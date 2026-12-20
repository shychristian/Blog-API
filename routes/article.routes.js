const express = require('express');
const requireAuth = require('../middlewares/requireAuth');   // Import the authentication middleware

const { postArticle, getAllArticle, searchArticles, getArticleById, updateArticleById, deleteArticleById } = require('../controllers/article.controller.js');

const router = express.Router();

router.use('/articles', requireAuth);   // Apply authentication middleware to all article routes

router.post('/articles', postArticle);
router.get('/articles', getAllArticle);
router.get('/articles/search', searchArticles);
router.get('/articles/:id', getArticleById);
router.put('/articles/:id', updateArticleById);
router.delete('/articles/:id', deleteArticleById);

module.exports = router;