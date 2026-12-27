const path = require('path');
const express = require('express');
const app = express();
const PORT = 4444;

app.set('view engine','hbs');
app.use(express.urlencoded({extended:true}));


app.use('/app', require('./routes/profile.routes'));

app.use('/auth',require('./routes/auth.routes'));

app.listen(PORT,()=>{
    console.log(`http://localhost:`+PORT);
});