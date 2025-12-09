import { Sequelize } from "sequelize";

const db = new Sequelize('database_app', 'root','Abigail12',{
    host:'localhost',
    dialect:'mysql'
})

export default db;