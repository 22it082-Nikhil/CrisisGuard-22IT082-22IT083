const express = require('express');
const Task = require('../models/Task');
const Volunteer = require('../models/Volunteer');
const Disaster = require('../models/Disaster');
const { protect, isAdmin, isAdminOrVolunteer } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all tasks (Admin) or assigned tasks (Volunteer)
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        let tasks;
        
        if (req.user.role === 'admin') {
            tasks = await Task.find()
                .populate('disaster', 'title type severity')
                .populate({ path: 'assignedVolunteers.volunteerId', populate: { path: 'userId', select: 'firstName lastName' } })
                .populate('createdBy', 'firstName lastName')
                .populate('assignedBy', 'firstName lastName')
                .sort({ createdAt: -1 });
        } else if (req.user.role === 'volunteer') {
            // Map authenticated user to their volunteer profile id
            const volunteer = await Volunteer.findOne({ userId: req.user.userId }).select('_id');
            if (!volunteer) {
                return res.json({ success: true, data: [] });
            }
            tasks = await Task.find({
                'assignedVolunteers.volunteerId': volunteer._id
            })
                .populate('disaster', 'title type severity')
                .populate({ path: 'assignedVolunteers.volunteerId', populate: { path: 'userId', select: 'firstName lastName' } })
                .populate('createdBy', 'firstName lastName')
                .sort({ createdAt: -1 });
        } else {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin or volunteer privileges required.'
            });
        }

        res.json({ success: true, data: tasks });
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ success: false, message: 'Error fetching tasks' });
    }
});

// @route   GET /api/tasks/all
// @desc    Get all tasks (Admin and Volunteer)
// @access  Private
router.get('/all', protect, async (req, res) => {
    try {
        if (!['admin', 'volunteer'].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        const tasks = await Task.find()
            .populate('disaster', 'title type severity')
            .populate({ path: 'assignedVolunteers.volunteerId', populate: { path: 'userId', select: 'firstName lastName' } })
            .populate('createdBy', 'firstName lastName')
            .populate('assignedBy', 'firstName lastName')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: tasks });
    } catch (error) {
        console.error('Error fetching all tasks:', error);
        res.status(500).json({ success: false, message: 'Error fetching all tasks' });
    }
});

// @route   GET /api/tasks/:id
// @desc    Get single task by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('disaster', 'title type severity')
            .populate({ path: 'assignedVolunteers.volunteerId', populate: { path: 'userId', select: 'firstName lastName email phone' } })
            .populate('createdBy', 'firstName lastName')
            .populate('assignedBy', 'firstName lastName');

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        res.json({ success: true, data: task });
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ success: false, message: 'Error fetching task' });
    }
});

// @route   POST /api/tasks
// @desc    Create a new task (Admin only)
// @access  Private (Admin)
router.post('/', protect, isAdmin, async (req, res) => {
    try {
        const { title, description, type, priority, location, requirements, timeline, disaster, resources, safety, isUrgent, tags } = req.body;

        const disasterExists = await Disaster.findById(disaster);
        if (!disasterExists) {
            return res.status(400).json({ success: false, message: 'Disaster not found' });
        }

        const task = new Task({
            title,
            description,
            type,
            priority,
            location,
            requirements,
            timeline,
            disaster,
            resources,
            safety,
            isUrgent,
            tags,
            createdBy: req.user.userId
        });

        await task.save();

        res.status(201).json({ success: true, message: 'Task created successfully', data: task });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ success: false, message: 'Error creating task' });
    }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task (Admin only)
// @access  Private (Admin)
router.put('/:id', protect, isAdmin, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        Object.keys(req.body).forEach(key => {
            if (key !== 'assignedVolunteers' && key !== 'progress') {
                task[key] = req.body[key];
            }
        });

        await task.save();

        res.json({ success: true, message: 'Task updated successfully', data: task });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ success: false, message: 'Error updating task' });
    }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task (Admin only)
// @access  Private (Admin)
router.delete('/:id', protect, isAdmin, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        await Task.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ success: false, message: 'Error deleting task' });
    }
});

// @route   POST /api/tasks/:id/assign
// @desc    Assign volunteer to task (Admin only)
// @access  Private (Admin)
router.post('/:id/assign', protect, isAdmin, async (req, res) => {
    try {
        const { volunteerId } = req.body;
        const volunteer = await Volunteer.findById(volunteerId);
        if (!volunteer) {
            return res.status(400).json({ success: false, message: 'Volunteer not found' });
        }

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        const alreadyAssigned = task.assignedVolunteers.find(a => a.volunteerId.toString() === volunteerId);
        if (alreadyAssigned) {
            return res.status(400).json({ success: false, message: 'Volunteer is already assigned to this task' });
        }

        await task.assignVolunteer(volunteerId, req.user.userId);

        // Set top-level status to 'In Progress' immediately after assignment per requirement
        task.status = 'In Progress';
        await task.save();

        res.json({ success: true, message: 'Volunteer assigned successfully', data: task });
    } catch (error) {
        console.error('Error assigning volunteer:', error);
        res.status(500).json({ success: false, message: 'Error assigning volunteer' });
    }
});

// @route   PUT /api/tasks/:id/volunteer/:volunteerId/status
// @desc    Update volunteer status on task (Admin or assigned volunteer)
// @access  Private
router.put('/:id/volunteer/:volunteerId/status', protect, async (req, res) => {
    try {
        const { status, notes } = req.body;
        const { id, volunteerId } = req.params;

        const task = await Task.findById(id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Verify permissions
        if (req.user.role !== 'admin') {
            // Map user to their volunteer profile id and compare
            const me = await Volunteer.findOne({ userId: req.user.userId }).select('_id');
            if (!me || me._id.toString() !== volunteerId) {
                return res.status(403).json({ success: false, message: 'Access denied' });
            }
        }

        // Ensure the volunteer is assigned to this task
        const isAssignedVolunteer = task.assignedVolunteers.find(a => a.volunteerId.toString() === volunteerId);
        if (!isAssignedVolunteer) {
            return res.status(400).json({ success: false, message: 'Volunteer not assigned to this task' });
        }

        await task.updateVolunteerStatus(volunteerId, status, notes);

        res.json({ success: true, message: 'Volunteer status updated successfully', data: task });
    } catch (error) {
        console.error('Error updating volunteer status:', error);
        res.status(500).json({ success: false, message: 'Error updating volunteer status' });
    }
});

// @route   GET /api/tasks/volunteers/available
// @desc    Get available volunteers for task assignment (Admin only)
// @access  Private (Admin)
router.get('/volunteers/available', protect, isAdmin, async (req, res) => {
    try {
        const volunteers = await Volunteer.find({ 'availability.isAvailable': true, status: 'Available' })
            .populate('userId', 'firstName lastName email phone location')
            .select('-password');

        res.json({ success: true, data: volunteers });
    } catch (error) {
        console.error('Error fetching available volunteers:', error);
        res.status(500).json({ success: false, message: 'Error fetching available volunteers' });
    }
});

// @route   GET /api/tasks/stats/overview
// @desc    Get task statistics overview (Admin only)
// @access  Private (Admin)
router.get('/stats/overview', protect, isAdmin, async (req, res) => {
    try {
        const totalTasks = await Task.countDocuments();
        const pendingTasks = await Task.countDocuments({ status: 'Pending' });
        const assignedTasks = await Task.countDocuments({ status: 'Assigned' });
        const inProgressTasks = await Task.countDocuments({ status: 'In Progress' });
        const completedTasks = await Task.countDocuments({ status: 'Completed' });
        const overdueTasks = await Task.countDocuments({ 'timeline.deadline': { $lt: new Date() }, status: { $nin: ['Completed', 'Cancelled'] } });

        res.json({ success: true, data: { total: totalTasks, pending: pendingTasks, assigned: assignedTasks, inProgress: inProgressTasks, completed: completedTasks, overdue: overdueTasks } });
    } catch (error) {
        console.error('Error fetching task stats:', error);
        res.status(500).json({ success: false, message: 'Error fetching task statistics' });
    }
});

module.exports = router; 