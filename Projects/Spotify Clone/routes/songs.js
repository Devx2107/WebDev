const mongoose = require ('../models/song') ; 
const express = require('express');
const router = express.Router(); 
const cloudinary = require('cloudinary').v2;

//create a basic song
router.post( '/add-song', async ( req,res ) => { 
    try {
        const { name, url } = req.body;
        const newSong = new mongoose({ name, url });
        await newSong.save();
        res.status(201).json(newSong);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
    const result = await cloudinary.uploader.upload(filePath, { resource_type: 'video' });
    res.send( req.body );
})

// All songs fetched 
router.get ( '/get-all', ( req,res ) => { 
    res.send( 'All songs via dom manipulations smth' );
})

module.exports = router ;
