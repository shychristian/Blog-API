const Joi = require('joi');
const ArticleModel = require('../models/article.model');

const postArticle = async (req, res, next) => {
    const ArticleSchema = Joi.object({
        title: Joi.string().required().min(5),
        content: Joi.string().required().min(20),
        author: Joi.string().optional().default('Guest'),
    });

    const { error, value } = ArticleSchema.validate(req.body);
    if (error) {
        return res.status(400).json('Please Provide Article Title and Content');
    }
    try {
        const {title, content, author} = value;
        const newArticle = new ArticleModel({ title, content, author: author || 'Guest', userId: req.user._id });
        await newArticle.save();
        res.status(200).json({
            message: 'Article Created Successfully',
            data: newArticle
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
}


const getAllArticle = async (req, res, next) => {
    const {limit = 10, page = 1} = req.query;
    const skip = (page - 1) * limit;
    try {
        const articles = await ArticleModel.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
        res.status(200).json({
            message: 'Articles Fetched Successfully',
            data: articles
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
}

// GET /articles/search?q=keyword
const searchArticles = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({ message: 'Query parameter "q" is required' });
    }

    const articles = await ArticleModel.find(
      { $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } });

    res.status(200).json({
      message: 'Search results fetched successfully',
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const getArticleById = async (req, res, next) => {
    try {
        const article = await ArticleModel.findById(req.params.id);
        if (!article) {
            return res.status(404).json({
                message: 'Article Not Found'
            });
        }return res.status(200).json({
            message: 'Article Fetched Successfully',
            data: article
        });

    } catch (error) {
        console.log(error);
        next(error);
    }
}

const updateArticleById = async (req, res, next) => {
     const ArticleSchema = Joi.object({
        title: Joi.string().min(5).optional(),
        content: Joi.string().min(20).optional(),
        author: Joi.string().optional(),
    });

    const { error, value } = ArticleSchema.validate(req.body);
    if (error) {
        return res.status(400).json('Please Provide Article Title and Content');
    }
        try {
        const article = await ArticleModel.findById(req.params.id);
        if (!article) {
            return res.status(404).json({
                message: 'Article Not Found'
            });
        }

        if (article.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You can only edit your own articles'
            });
        }

        Object.assign(article, value);
        await article.save();

        res.status(200).json({
            message: 'Article Updated Successfully',
            data: article
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
}

const deleteArticleById = async (req, res, next) => {
    try {
        const article = await ArticleModel.findById(req.params.id);
        if (!article) {
            return res.status(404).json({
                message: 'Article Not Found'
            });
        }

        if (article.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You can only delete your own articles'
            });
        }

        await article.deleteOne();

        res.status(200).json({
            message: 'Article Deleted Successfully',
            data: article
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
}

module.exports = {
    postArticle,
    getAllArticle,
    getArticleById,
    updateArticleById,
    deleteArticleById,
    searchArticles
};