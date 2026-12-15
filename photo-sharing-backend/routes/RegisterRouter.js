const express = require("express");
const User = require("../db/userModel");
const router = express.Router();

// API 3: Dang ky user moi

router.post("/register", async(req, res) => {
    const {
        login_name,
        password,
        first_name,
        last_name,
        location,
        description,
        occupation
    } = req.body

    const requiredFields = [login_name, password, first_name, last_name];
    if (requiredFields.some((value) => typeof value !== 'string' || !value.trim())) {
        return res.status(400).json({
            message: 'Please provide all required fields!'
        })
    }
    try {
        const existingUser = await User.findOne({login_name: login_name})
        if (existingUser) {
            return res.status(400).json({
                message: 'Username already exists!'
            })
        }

        const newUser = new User({
            login_name: login_name.trim(),
            password: password,
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            location: location || ' ',
            description: description || ' ',
            occupation: occupation || ' '
        })
        await newUser.save()

        res.status(200).json({
            login_name: newUser.login_name,
            first_name: newUser.first_name,
            last_name: newUser.last_name
        })
    }
    catch (error) {
        console.error('Registration error:', error)
        res.status(500).json({message: 'Server error'})
    }
})

module.exports = router;
