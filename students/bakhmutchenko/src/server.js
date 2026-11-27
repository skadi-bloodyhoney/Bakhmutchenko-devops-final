const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

createApp().listen(PORT, () => {
  console.log(`Quote of the Day is running on port ${PORT} (version: ${process.env.APP_VERSION || 'dev'})`);
});
