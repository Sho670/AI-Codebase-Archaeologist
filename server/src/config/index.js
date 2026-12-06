require('dotenv').config()

module.exports = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  github: {
    token: process.env.GITHUB_TOKEN || '',
    apiBaseUrl: 'https://api.github.com',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },

  limits: {
    maxFiles: parseInt(process.env.MAX_FILES || '500', 10),
    maxFileSizeBytes: parseInt(process.env.MAX_FILE_SIZE_BYTES || '524288', 10), // 512 KB
    maxTreeDepth: parseInt(process.env.MAX_TREE_DEPTH || '8', 10),
    maxRepoSizeMB: parseInt(process.env.MAX_REPO_SIZE_MB || '100', 10),
    // Analysis engine: how many files to fetch content for (GitHub API calls)
    maxFilesToFetch: parseInt(process.env.MAX_FILES_TO_FETCH || '80', 10),
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 min
    max: parseInt(process.env.RATE_LIMIT_MAX || '60', 10),
  },
}
