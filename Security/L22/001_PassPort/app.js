const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const PORT = 4444; 
app.set ( 'viewengine', 'hbs') ;
app.use ( express.urlencoded( { extended: true } ) ) ;

app.listen (PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}