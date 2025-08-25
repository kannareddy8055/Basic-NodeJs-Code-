const express = require("express");
const short = require("short-uuid");
const app = express();
const port = process.env.PORT || 3000;

const fs = require("fs");
const usersData = fs.readFileSync("./dev-data.json", "utf-8");
const usersDetails = JSON.parse(usersData);

app.get("/api/user", function(req, res) {
    try {
        console.log("I am in get method");
        if (usersDetails.length == 0) {
            throw new Error("Data not found");
        }
        res.status(200).json({
            status:"success",
            message: usersDetails
        })
    }
    catch (err) {
        res.status(404).json({
            status: "fail",
            message: err.message
        })
    }
})

app.use(express.json());

app.use(function(req, res, next){
    console.log("got request from app.use for post method");
    if (req.method === "POST") {
        const newUser = req.body;
        try {
            if (Object.keys(newUser).length === 0) {
                throw new Error("User details is empty");
            }
            next();

        } catch (err) {
            res.status(404).json({
                status:"fail",
                message: err.message
            })
        }
    } else {
        next();
    }
})

app.post("/api/user", function(req, res) {
    console.log("I am in post method");
    const newUser = req.body;
    const id = short.generate();
    newUser.id = id;
    usersDetails.push(newUser);
    const strUsersDetails = JSON.stringify(usersDetails);
    fs.writeFileSync("./dev-data.json", strUsersDetails);
    res.status(200).json({
        status:"success",
        message: "New user added successfully"
    })
})

function getUserById(id) {
   const user = usersDetails.find(user => user.id == id);
   if (!user) {
    return "No user found with id";
   } else {
    return user;
   }
}

app.get("/api/user/:userId", function(req, res) {
    try {
        console.log("I am in get by id method");
        const userId = req.params.userId;
        const requiredUserData = getUserById(userId);
        if (requiredUserData == "No user found with id") {
            throw new Error("No user found with given id");
        }  
        res.status(200).json({
            status: "success",
            message: requiredUserData
        })

    } catch(err) {
        res.status(404).json({
            status:"fail",
            message:err.message
        })
    }
})

app.use(function(req, res) {
    console.log("got request from app.use");
    res.status(200).json({
        status: "fail",
        message: "404 page not found"
    })
})

app.listen(port, function() {
    console.log(`Server in running on ${port} port`)
})