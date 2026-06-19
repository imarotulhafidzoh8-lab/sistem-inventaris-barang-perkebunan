import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { KategoriController } from '../controllers/kategoriController';
import { BarangController } from '../controllers/barangController';
import { BarangMasukController } from '../controllers/barangMasukController';
import { BarangKeluarController } from '../controllers/barangKeluarController';

const router = Router();

// 1. Dashboard Endpoint
router.get('/dashboard', DashboardController.getStats);

// 2. Kategori CRUD endpoints
router.get('/kategori', KategoriController.getAll);
router.get('/kategori/:id', KategoriController.getById);
router.post('/kategori', KategoriController.create);
router.put('/kategori/:id', KategoriController.update);
router.delete('/kategori/:id', KategoriController.delete);

// 3. Barang CRUD endpoints
router.get('/barang', BarangController.getAll);
router.get('/barang/:id', BarangController.getById);
router.post('/barang', BarangController.create);
router.put('/barang/:id', BarangController.update);
router.delete('/barang/:id', BarangController.delete);

// 4. Barang Masuk CRUD endpoints
router.get('/barang-masuk', BarangMasukController.getAll);
router.get('/barang-masuk/:id', BarangMasukController.getById);
router.post('/barang-masuk', BarangMasukController.create);
router.put('/barang-masuk/:id', BarangMasukController.update);
router.delete('/barang-masuk/:id', BarangMasukController.delete);

// 5. Barang Keluar CRUD endpoints
router.get('/barang-keluar', BarangKeluarController.getAll);
router.get('/barang-keluar/:id', BarangKeluarController.getById);
router.post('/barang-keluar', BarangKeluarController.create);
router.put('/barang-keluar/:id', BarangKeluarController.update);
router.delete('/barang-keluar/:id', BarangKeluarController.delete);

export default router;
