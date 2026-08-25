const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController'); // Menuju controller yang kita fix sebelumnya

router.post('/register', authController.registerAdmin);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

module.exports = router;