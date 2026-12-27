/*
Routers are mini servers that can handle requests
But they cannot do listen wala part that is only to be done 
via express app object
*/

const routers = require('express').Router();

routers.get('/profile',(req,res)=>{
    res.send("Hey Welcome To profile");
})

routers.get('/profile/:name',(req,res)=>{
    const {name} = req.params;
    res.send(`Hi welcome : ${name}`);
})

module.exports = routers;