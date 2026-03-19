const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '../data/productos.json');
const leer = () => JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const guardar = (d) => fs.writeFileSync(dataPath, JSON.stringify(d, null, 2));
router.get('/', (req, res) => res.json(leer()));
router.get('/:id', (req, res) => {
  const p = leer().find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'No encontrado' });
  res.json(p);
});
router.post('/', (req, res) => {
  const lista = leer();
  const nuevo = { id: String(Date.now()), ...req.body, disponible: true };
  lista.push(nuevo);
  guardar(lista);
  res.status(201).json(nuevo);
});
router.put('/:id', (req, res) => {
  const lista = leer();
  const idx = lista.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'No encontrado' });
  lista[idx] = { ...lista[idx], ...req.body };
  guardar(lista);
  res.json(lista[idx]);
});
router.delete('/:id', (req, res) => {
  let lista = leer();
  lista = lista.filter(x => x.id !== req.params.id);
  guardar(lista);
  res.json({ mensaje: 'Eliminado' });
});
module.exports = router;
