const db = require('../config/db');

exports.createTask = (req, res) => {
  const { title, description, due_date } = req.body;
  const userId = req.user.id;

  db.query(
    'INSERT INTO tasks (user_id, title, description, due_date) VALUES (?,?,?,?)',
    [userId, title, description, due_date],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.status(201).json({ message: 'Task created successfully' });
    }
  );
};

exports.getTasks = (req, res) => {
  db.query('SELECT * FROM tasks WHERE user_id = ?', [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

exports.updateTask = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    'UPDATE tasks SET status=? WHERE id=? AND user_id=?',
    [status, id, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
      res.json({ message: 'Task updated successfully' });
    }
  );
};

exports.deleteTask = (req, res) => {
  const { id } = req.params;

  db.query(
    'DELETE FROM tasks WHERE id=? AND user_id=?',
    [id, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
      res.json({ message: 'Task deleted successfully' });
    }
  );
};
