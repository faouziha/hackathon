const { Sequelize } = require('sequelize');
const config = require('./default.json');

const db = config.DB;

const sequelize = new Sequelize(
    db.name,
    db.user,
    db.password,
    {
        host: db.host,
        dialect: db.dialect,
        port: db.port,
    }
)

sequelize.authenticate()
    .then(() => {
        console.log('✅ Database connected successfully');
    })
    .catch(err => {
        console.error('Unable to connect to the database:', err);
    });

module.exports = sequelize;