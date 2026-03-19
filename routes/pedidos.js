const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '../data/pedidos.json');
const leer = () => JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const guardar = (d) => fs.writeFileSync(dataPath, JSON.stringify(d, null, 2));
router.get('/', (req, res) => {
  const pedidos = leer();
  res.json(pedidos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
});
router.get('/:id', (req, res) => {
  const p = leer().find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'No encontrado' });
  res.json(p);
});
router.post('/', (req, res) => {
  const pedidos = leer();
  const { cliente, items, metodoPago, direccion } = req.body;
  if (!cliente || !items || items.length === 0)
    return res.status(400).json({ error: 'Datos incompletos' });
  const total = items.reduce((s, i) => s + (i.precio * i.cantidad), 0);
  const nuevo = {
    id: 'PED-' + String(Date.now()),
    cliente, items,
    total: parseFloat(total.toFixed(2)),
    metodoPago, direccion,
    estado: 'pendiente',
    fecha: new Date().toISOString()
  };
  pedidos.push(nuevo);
  guardar(pedidos);
  res.status(201).json(nuevo);
});
router.put('/:id/estado', (req, res) => {
  const pedidos = leer();
  const idx = pedidos.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'No encontrado' });
  pedidos[idx].estado = req.body.estado;
  guardar(pedidos);
  res.json(pedidos[idx]);
});
router.delete('/:id', (req, res) => {
  let pedidos = leer().filter(x => x.id !== req.params.id);
  guardar(pedidos);
  res.json({ mensaje: 'Eliminado' });
});
module.exports = router;
