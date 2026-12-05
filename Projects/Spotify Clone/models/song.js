const mongoose = require ('mongoose') ; 

const songSchema = new mongoose.Schema({ 
    // id : {
    //     type : Number , 
    //     required : true 
    // }, 
    // Not required as MongoDB will automatically generate an _id for each document
    name : {
        type : String , 
        required : true 
    }, 
    url : {
        type : String , 
        required : true
    }
});
module.exports = mongoose.model('Song', songSchema);


