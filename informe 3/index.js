const express = require('express');
const dataConection = require('./db');
const app = express();
app.use(express.json());
const port = 8080;

const conexion = dataConection.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'usuario'
});

conexion.connect((err) => {
  if (err) {
    console.error('Error de conexión: ' + err.stack);
    return;
  }
  console.log('Conectado a la base de datos con ID ' + conexion.threadId);
});

// crear usuarios
app.post('/usuarios', (req, res) => {
  const {id, nombre, apellido, edad, email} = req.body;
  if (!id || !nombre || !apellido || !edad || !email) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }
  conexion.query('INSERT INTO usuarios (id, nombre, apellido, edad, email) VALUES (?, ?, ?, ?, ?)',
    [id, nombre, apellido, edad, email],
    (err, results) => { 
      if (err) {
        console.error('Error al insertar usuario:', err);
        return res.status(500).json({ error: 'Error al insertar usuario' });
      }
      res.status(201).json({ message: 'Usuario creado exitosamente', id: results.insertId });
    });
});

// obtener usuarios
app.get('/usuarios', (req, res) => {
  conexion.query('SELECT * FROM usuarios', (err, results) => {
    if (err) {
      console.error('Error al obtener usuarios:', err);
      return res.status(500).json({ error: 'Error al obtener usuarios' });
    }
    res.json(results);
  });
});

// obtener usuario por id
app.get('/usuarios/:id', (req, res) => {
  const { id } = req.params;
  conexion.query('SELECT * FROM usuarios WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error al obtener usuario:', err);
      return res.status(500).json({ error: 'Error al obtener usuario' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(results[0]);
  });
});

// Modificar usuario
app.put('/usuarios/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, edad, email } = req.body;

  conexion.query('UPDATE usuarios SET nombre = ?, apellido = ?, edad = ?, email = ? WHERE id = ?',
    [nombre, apellido, edad, email, id],
    (err, results) => {
      if (err) {
        console.error('Error al actualizar usuario:', err);
        return res.status(500).json({ error: 'Error al actualizar usuario' });
      }
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.json({ message: 'Usuario actualizado exitosamente' });
    });
});

// Eliminar usuario
app.delete('/usuarios/:id', (req, res) => {
  const { id } = req.params;  
  conexion.query('DELETE FROM usuarios WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error al eliminar usuario:', err);
      return res.status(500).json({ error: 'Error al eliminar usuario' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ message: 'Usuario eliminado exitosamente' });
  });
});



app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});