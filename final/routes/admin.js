const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();
const CATEGORIES = ['Charms', 'Rings', 'Bracelets', 'Necklaces'];

// GET /admin/login
router.get('/login', (req, res) => {
    if (req.session && req.session.isAdmin) {
        return res.redirect('/admin/products');
    }
    res.render('admin/login', { error: null });
});

// POST /admin/login
router.post('/login', (req, res) => {
    const { password } = req.body;
    if (password && password === process.env.ADMIN_PASSWORD) {
        req.session.isAdmin = true;
        return res.redirect('/admin/products');
    }
    return res.status(401).render('admin/login', {
        error: 'Incorrect password. Please try again.'
    });
});

// Protect every /admin route below this line
router.use(requireAdmin);

// GET /admin -> redirect to /admin/products
router.get('/', (req, res) => {
    res.redirect('/admin/products');
});

// POST /admin/logout
router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.redirect('/admin/login');
    });
});

// GET /admin/products -> list all products
router.get('/products', async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.render('admin/products', { products });
    } catch (err) {
        next(err);
    }
});

// GET /admin/products/new -> new product form
router.get('/products/new', (req, res) => {
    res.render('admin/form', {
        mode: 'create',
        product: {},
        errors: [],
        categories: CATEGORIES
    });
});

// POST /admin/products -> create product
router.post('/products', async (req, res, next) => {
    const formData = {
        name: req.body.name || '',
        price: req.body.price ?? '',
        category: req.body.category || '',
        image: req.body.image || '',
        description: req.body.description || '',
        stock: req.body.stock ?? ''
    };

    try {
        await Product.create({
            name: req.body.name,
            price: req.body.price === '' ? undefined : req.body.price,
            category: req.body.category,
            image: req.body.image && req.body.image.trim() !== '' ? req.body.image.trim() : '/doom_mask.jpg',
            description: req.body.description || '',
            stock: req.body.stock === '' ? undefined : req.body.stock
        });

        req.flash('success', 'Product created');
        return res.redirect('/admin/products');
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            const errors =
                err.name === 'ValidationError'
                    ? Object.values(err.errors).map((e) => e.message)
                    : [err.message];
            return res.status(422).render('admin/form', {
                mode: 'create',
                product: formData,
                errors,
                categories: CATEGORIES
            });
        }
        next(err);
    }
});

// GET /admin/products/:id/edit -> edit product form
router.get('/products/:id/edit', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        res.render('admin/form', {
            mode: 'edit',
            product,
            errors: [],
            categories: CATEGORIES
        });
    } catch (err) {
        next(err);
    }
});

// POST /admin/products/:id -> update product
router.post('/products/:id', async (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).render('404', { message: 'Product not found' });
    }

    const formData = {
        _id: req.params.id,
        name: req.body.name || '',
        price: req.body.price ?? '',
        category: req.body.category || '',
        image: req.body.image || '',
        description: req.body.description || '',
        stock: req.body.stock ?? ''
    };

    try {
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name: req.body.name,
                price: req.body.price === '' ? null : req.body.price,
                category: req.body.category,
                image: req.body.image && req.body.image.trim() !== '' ? req.body.image.trim() : '/doom_mask.jpg',
                description: req.body.description || '',
                stock: req.body.stock === '' ? 10 : req.body.stock
            },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        req.flash('success', 'Product updated');
        return res.redirect('/admin/products');
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            const errors =
                err.name === 'ValidationError'
                    ? Object.values(err.errors).map((e) => e.message)
                    : [err.message];
            return res.status(422).render('admin/form', {
                mode: 'edit',
                product: formData,
                errors,
                categories: CATEGORIES
            });
        }
        next(err);
    }
});

// POST /admin/products/:id/delete -> delete product
router.post('/products/:id/delete', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        const deleted = await Product.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        req.flash('success', 'Product deleted');
        return res.redirect('/admin/products');
    } catch (err) {
        next(err);
    }
});

module.exports = router;