const Task = require('../models/Task');
const Project = require('../models/Project');

const hasProjectAccess = async (projectId, userId, role) => {
  if (role === 'admin') return true;
  const project = await Project.findById(projectId);
  if (!project) return false;
  return (
    project.owner.toString() === userId.toString() ||
    project.members.some((m) => m.toString() === userId.toString())
  );
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, projectId, assignedTo, dueDate } = req.body;
    if (!title || !projectId) {
      return res.status(400).json({ message: 'Title and project are required.' });
    }

    const canAccess = await hasProjectAccess(projectId, req.user._id, req.user.role);
    if (!canAccess) return res.status(403).json({ message: 'Access denied to this project.' });

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      dueDate: dueDate || null,
    });

    await task.populate('assignedTo createdBy', 'name email');
    await task.populate('project', 'name color');
    res.status(201).json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { projectId, assignedTo, status, priority, overdue } = req.query;
    const filter = {};

    // Scope by access
    if (req.user.role !== 'admin') {
      const accessibleProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      filter.project = { $in: accessibleProjects.map((p) => p._id) };
    }

    if (projectId) filter.project = projectId;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (overdue === 'true') {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: 'done' };
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name color')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name color owner members');

    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const canAccess = await hasProjectAccess(task.project._id, req.user._id, req.user.role);
    if (!canAccess) return res.status(403).json({ message: 'Access denied.' });

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const canAccess = await hasProjectAccess(task.project._id, req.user._id, req.user.role);
    if (!canAccess) return res.status(403).json({ message: 'Access denied.' });

    const isAdmin = req.user.role === 'admin';
    const isAssignee = task.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignee) {
      return res.status(403).json({ message: 'Only admins or the assigned member can update this task.' });
    }

    if (isAdmin) {
      // Admins can update all fields
      const { title, description, status, priority, assignedTo, dueDate } = req.body;
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (assignedTo !== undefined) task.assignedTo = assignedTo;
      if (dueDate !== undefined) task.dueDate = dueDate;
    } else {
      // Members can only update the status of their assigned task
      if (req.body.status !== undefined) task.status = req.body.status;
    }

    await task.save();
    await task.populate('assignedTo createdBy', 'name email');
    await task.populate('project', 'name color');
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete tasks.' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const isAdmin = req.user.role === 'admin';

    let projectFilter = isAdmin ? {} : { $or: [{ owner: userId }, { members: userId }] };
    const myProjects = await Project.find(projectFilter).select('_id');
    const projectIds = myProjects.map((p) => p._id);

    const taskFilter = { project: { $in: projectIds } };

    const [total, todo, inProgress, done, overdue] = await Promise.all([
      Task.countDocuments(taskFilter),
      Task.countDocuments({ ...taskFilter, status: 'todo' }),
      Task.countDocuments({ ...taskFilter, status: 'in_progress' }),
      Task.countDocuments({ ...taskFilter, status: 'done' }),
      Task.countDocuments({
        ...taskFilter,
        status: { $ne: 'done' },
        dueDate: { $lt: new Date() },
      }),
    ]);

    const recentTasks = await Task.find(taskFilter)
      .populate('assignedTo', 'name')
      .populate('project', 'name color')
      .sort({ updatedAt: -1 })
      .limit(5);

    res.json({
      stats: { total, todo, inProgress, done, overdue },
      recentTasks,
      projectCount: projectIds.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
