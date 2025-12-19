const express = require("express")
require("dotenv").config()
const path = require("path");
const app = express();
const escape = require("escape-html");
const session = require("express-session")
const fs = require("fs").promises
const bcrypt = require("bcryptjs");
const fileUpload = require('express-fileupload');

// Angående escape
// https://pugjs.org/language/attributes.html



app.listen(3456, () => {

})

app.use(fileUpload({

}));

app.use(express.static("static"));

app.use(session({
    secret: process.env.session_sec,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}))

app.use(express.urlencoded({extended: true}))

//Account information automatically added pug renders
app.use((req, res, next)=>{

    res.locals.username = req.session.username
    res.locals.userId = req.session.userId
    res.locals.permission = req.session.permission
    next();
})

app.set("view engine", "pug");
app.set('views', path.join(__dirname, 'public')); 

async function generateId(list,name){

    id = name.replaceAll(" ","") + "-" + Math.floor(Math.random()*9000+10000)

    if(list.find(c => c.id == id)) return await generateId(list,name)
    
    return id
}

async function timeSinceTime(time){
    let timeT = Math.floor((Date.now() - time)/1000)
            if(timeT > 31557599){
                year = Math.floor(timeT/31557600)
                timeT -= year*31557600
                month = Math.floor(timeT/2591999)
                if(year > 1){
                    newTimeT = year + "years " + month + "mon"
                }
                else{
                    newTimeT = year + "year " + month + "mon"
                }
            }
            else if (timeT > 2592000){
                month = Math.floor(timeT/2591999)
                timeT -= month*2592000
                day = Math.floor(timeT/86400)
                newTimeT = month + "mon " + day + "d"
            }
            else if(timeT > 86399){
                day = Math.floor(timeT/86400)
                timeT -= day*86400
                hour = Math.floor(timeT/3600)
                newTimeT = day + "d " + hour + "h" 
            }
            else if(timeT > 3599){
                hour = Math.floor(timeT/3600)
                timeT -= hour*3600
                min = Math.floor(timeT/60)
                timeT -= min*60
                newTimeT = hour + "h " + min + "m"
            }
            else if(timeT > 59){
                min = Math.floor(timeT/60)
                timeT -= min*60
                newTimeT = min + "m " + timeT + "s"
            }
            else{
                newTimeT = timeT + "s"
            }
    return newTimeT
}

app.get("/", async (req,res) => {
    try {

        let users = JSON.parse(await fs.readFile("users.json"))
        const roomList = JSON.parse(await fs.readFile("rooms.json"))
        const posts = JSON.parse(await fs.readFile("posts.json"))
        

        console.log(req.query.search)
        if(req.query.search){
            users = users.filter(c => c.id.includes(req.query.search))
            showListAtStart = true
        }
        else{
            user = users
            showListAtStart = false
        }
        res.render("home", {
            pageTitle: escape("Kattechatt"),
            search: req.query.search,
            users: users,
            rooms: roomList,
            posts: posts,
            showListAtStart: showListAtStart
        })
    }
    catch (error) {
        console.log(error)
    }
})

app.get("/profile/:id", async (req, res) => {
    try {
        console.log("running profile Get")
        const users = JSON.parse(await fs.readFile("users.json"))
        const pageUser = users.find(c => c.id == req.params.id)
        if(!pageUser) return res.redirect("/?error=Profile Id does not exist")
        const timeSince = await timeSinceTime(pageUser.timeCreated)
        const user = users.find(c => c.id==req.session.userId)
        const roomList = JSON.parse(await fs.readFile("rooms.json"))

        //Makes a list of user objects from the id:s in friendList key

        //const friendList = users.filter(c => user.friendList.filter(f => c.id == f))




        let friendListUser = []
        users.forEach(u => {
            pageUser.friendList.forEach(f => {
                if(u.id == f){
                    friendListUser.push(u)
                }
            })
        })

        pageUsername = pageUser.username

        let posts = JSON.parse(await fs.readFile("posts.json"))

        posts = await Promise.all( 

            posts.map(async c => {
                
                //Removing posts meant for a different room
                if(c.writer != req.params.id) return false

                //Set author to username or "unkown"
                try{
                    const room = roomList.find(u => u.id == c.id)
                    c.room = room.title

                }
                catch{
                    c.room = "unknown"
                    console.log(c)

                }

                //fixing time since
                c.timeSince = await timeSinceTime(c.timeSince)
                return c
            })
        );

        posts = posts.filter(p => p) // remove false values

        console.log(posts)



        if(pageUser.profilePic){

            if(pageUser.profilePicOffset){
                profilePicOffsetX = pageUser.profilePicOffset[0]
                profilePicOffsetY = pageUser.profilePicOffset[1]
                profilePicOffsetZ = pageUser.profilePicOffset[2]
            }
            else{
                profilePicOffsetX = "0"
                profilePicOffsetY = "-7.3"
                profilePicOffsetZ = "0.33"
            }

            profilePic = req.params.id + ".png"
        }
        else{
            profilePic = "default.webp"
            profilePicOffsetX = "0"
            profilePicOffsetY = "-10"
            profilePicOffsetZ = "40"
        }

        res.cookie.XOffsetCookie = profilePicOffsetX

        res.render("profile", {
            error: req.query.error,
            pageTitle: pageUsername,
            pageId: req.params.id,
            bio: pageUser.bio,
            createdDate: timeSince,
            friendList: friendListUser,
            userProfilePic: profilePic,
            profileXOffset: profilePicOffsetX,
            profileYOffset: profilePicOffsetY,
            profileZOffset: profilePicOffsetZ,
            posts: posts
        })

    } catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong")
    }
})

app.post("/profile/:id", async (req, res) => {
    try {
        console.log("running profile Post")

        if(req.session.userId != req.params.id) res.redirect("/profile/" + req.params.id + "?error=Not logged in to this user")

        if(req.body.nameChange.length > 25) return res.redirect("/register?error=Username can't be longer than 25 characters")
        if(req.body.bioChange.length > 200) return res.redirect("/register?error=Username can't be longer than 200 characters")

        const users = JSON.parse(await fs.readFile("users.json"))
        const user = users.find(c => c.id == req.session.userId)

        user.username = escape(req.body.nameChange)
        user.bio = escape(req.body.bioChange)

        await fs.writeFile("users.json", JSON.stringify(users, null, 3))
        req.session.username = user.username
        
        res.redirect("/profile/" + req.session.userId)

    } catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong")
    }
})

app.post("/profilePicture/:id", async (req, res) => {
    try {

        console.log(req.files)
        if(req.session.userId != req.params.id) res.redirect("/profile/" + req.params.id + "?error=Not logged in to this user")
        if(!req.files) res.redirect("/profile/" + req.params.id + "?error=No File Uploaded") 
        if(req.files.profilePic.mimetype == "image/png") res.redirect("/profile/" + req.params.id + "?error=No File Uploaded") 

        console.log("running profilePicture")
        const users = JSON.parse(await fs.readFile("users.json"))
        const user = users.find(c => c.id == req.session.userId)
        console.log(user)
        console.log(req.files)

        req.files.profilePicture.mv("static/profilePic/" + req.params.id + ".png")
        user.profilePic = true

        await fs.writeFile("users.json", JSON.stringify(users, null, 3))

        res.redirect("/profile/" + req.params.id)


    } catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong")        
    }

})

app.post("/profilePictureOffset/:id", async (req, res) => {
    try {

        if(req.session.userId != req.params.id) res.redirect("/profile/" + req.params.id + "?error=Not logged in to this user")

        console.log("running profilePicture Offset")
        const users = JSON.parse(await fs.readFile("users.json"))
        const user = users.find(c => c.id == req.session.userId)
        console.log(user)

        user.profilePicOffset = [req.body.XOffset, req.body.YOffset, req.body.ZOffset]

        await fs.writeFile("users.json", JSON.stringify(users, null, 3))

        res.redirect("/profile/" + req.params.id)


    } catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong")        
    }

})


app.post("/addFriendProcess", async (req,res) => {
    id = req.body.idToAdd
    roomId = req.body.idOfRoom

    if(req.session.userId != roomId) return res.redirect("/profile/" + roomId + "/?error=You are not this profiles owner")

    const users = JSON.parse(await fs.readFile("users.json")) 
    const user = users.find(c => c.id==req.session.userId)

    if(!users.find(c => c.id==id)) return res.redirect("/profile/" + roomId + "/?error=No user with this id found")

    if(!user.friendList.find(c => c == id)){
    user.friendList.push(escape(users.find(c => c.id==id).id))
    }
    else{
        return res.redirect("profile/" + roomId + "/?error=Person already on friends list")
    }

    await fs.writeFile("users.json", JSON.stringify(users, null, 3))

    res.redirect("/profile/" + user.id)
})


app.get("/register", async (req,res) => {
    try {

        error = req.query.error

        res.render("register", {
            pageTitle: "Register",
            error: error

        })

    } catch {
        res.status(500).send("Error loading")
    }
})

app.post("/registerProcess", async (req,res) => {
    try{
        //Defining variables
        const username = req.body.username
        const email = req.body.email
        const password = req.body.password

        if(username.length > 25) return res.redirect("/register?error=Username can't be longer than 25 characters")
        if(email.length > 40) return res.redirect("/register?error=Email can't be longer than 40 characters")
        if(password.length > 20) return res.redirect("/register?error=Password can't be longer than 20 characters")

        const passwordCheck = req.body.passwordCheck
        const timeCreated = Date.now() 
        const bio = "This profile has not set a custom bio"
        const friendList = []
        let users = JSON.parse(await fs.readFile("users.json"))
        const id = await generateId(users,username)
        let user = {"email": email, "username": username, "password": await bcrypt.hash(req.body.password, 12), "id": id, "timeCreated": timeCreated, "bio": bio, "friendList": friendList}

        //Checking password check
        if(password != passwordCheck) return res.redirect("/?Password check did not match password")

        //Checking if user already exists
        if(users.find(u => u.email == user.email)) return res.redirect("/?User already exists")

        //Adding new user
        users.push(user)

        //Saving new list
        await fs.writeFile("users.json", JSON.stringify(users, null, 3))

        //Sending user back to home page
        res.redirect("/login?error=Account has been created")
    } 
    //If unexpected problem happends
    catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong with creating an account")
    }
})


app.get("/login", async (req,res) => {
    try {
        error = req.query.error
        if(!req.query.error) error = ""

        res.render("login", {
            pageTitle: "Login",
            error: error
        })

    } 
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    }
})

app.post("/loginProcess", async (req,res) => {
    try {
        let users = JSON.parse(await fs.readFile("users.json"))
        let user = users.find(u => req.body.email == u.email)

        if (!user) return res.redirect("/login?error=No user with that email exists")

        // Compare går in och letar upp ditt salt och hashar det du försöker logga in med på samma sätt och sedan jämför...
        const pwCheck = await bcrypt.compare(req.body.password, user.password);

        if(!pwCheck) return res.redirect("/login?error=Wrong password");

        req.session.loggedIn = true
        req.session.email = user.email
        req.session.userId = user.id
        req.session.username = user.username
        req.session.permission = user.permission || 0
        console.log(req.session.permission)
        res.redirect("/")

    } 
    catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong with logging in to an account")
    }
})


app.get("/logout", async (req,res) => {
    try {
        req.session.loggedIn = false
        req.session.email = null
        req.session.userId = null
        req.session.username = null
        req.session.permission = null

        res.redirect("/")

    } 
    catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong with logging out in to an account")
    }
})

app.get("/deleteUser/:id", async (req,res) => {
    try {
        console.log(req.session.permission)

        if(!(req.session.permission > 1)) return res.redirect("/?error=Not authenticated")

        let users = JSON.parse(await fs.readFile("users.json"))
        let user = users.find(u => req.params.id == u.id)

        if (!user) return res.redirect("/?error=User with that id doesn't exist")

        users = users.filter(c => c != user)

        await fs.writeFile("users.json", JSON.stringify(users, null, 3))

        res.redirect("/?error=account deleted")

    } 
    catch (error) {
        console.error(error)
        res.status(500).send("Something went wrong")
    }
})


app.get("/roomList", async (req,res) => {
    try {
        //Definerar variabler
        let roomList = JSON.parse(await fs.readFile("rooms.json"))
        const search = req.query.search
        error = req.query.error

        //filter roomList based on search
        if(search){
            roomList = roomList.filter(i => i.title.includes(search) | i.id.includes(search))
        }


        //Set time since last message variable
        roomList.forEach(async el => {
            el.timeSince = await timeSinceTime(el.timeLastMessage)
        });


        //render and send pug to user
        res.render( await "roomList", {
            pageTitle: "Room List",
            RList: roomList,
            search: search,
            error: error

        })
    } 
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    }
})


app.get("/createRoom", async(req,res) => {
    try {

        if(!req.session.loggedIn) return res.redirect("/roomList?error=Must be logged in to create room")

        error = req.query.error
        if(!req.query.error) error = ""
        
        res.render("createRoom", {
            pageTitle: "createRoom",

        })
    } 
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    }
})

app.post("/createRoomProcess", async (req,res) => {
    try {

        //Declaring variables
        const title = req.body.title
        const desc = req.body.desc
        const invites = req.body.invites.split(",")
        const private = req.body.private

        if(title.length > 25) return res.redirect("/createRoom?error=Title can't be longer than 25 characters")
        if(desc.length > 100) return res.redirect("/createRoom?error=Description can't be longer than 100 characters")

        let rooms = JSON.parse(await fs.readFile("rooms.json"))
        const id = (await generateId(rooms,title)).replace("#","_")
        let room = {"title": title, "desc": desc, "posts": 0 , "timeLastMessage": Date.now() , "invites": invites, "id": id, "private": private}



        //Checking if room with same title exists
        if(rooms.find(r => r.title == room.title)) return res.redirect("/createRoom?error=Room with same title already exists")

        //Adding new room
        rooms.unshift(room)

        //Saving new list
        await fs.writeFile("rooms.json", JSON.stringify(rooms, null, 3))

        //Sending user back to home page
        res.redirect("/")
    }
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    }



})


app.get("/room/:id{/:error}", async (req,res) => {
    try {
        console.log("Running Room")
        const roomList = JSON.parse(await fs.readFile("rooms.json"))
        const room = roomList.find(r => r.id == req.params.id)
        let posts = JSON.parse(await fs.readFile("posts.json"))
        const users = JSON.parse(await fs.readFile("users.json"))

        posts = await Promise.all( 

            posts.map(async c => {
                
                //Removing posts meant for a different room
                if(c.id != req.params.id) return false

                //Set author to username or "unkown"
                try{
                    user = users.find(u => u.id == c.writer)
                    c.writerUsername = user.username

                }
                catch{
                    console.log(c)
                    c.writer = "unknown"
                    c.writerUsername = "unknown"
                }

                try{

                    if(user.profilePic){
                        c.profilePic = "/profilePic/" + user.id + ".png"
                        c.profileXOffset = user.profilePicOffset[0]
                        c.profileYOffset = user.profilePicOffset[1]
                        c.profileZOffset = user.profilePicOffset[2]
                    }
                }

                catch{

                }


                //fixing time since
                c.timeSince = await timeSinceTime(c.timeSince)
                return c
            })
        );


        posts = posts.filter(p => p) // remove false values

        console.log(posts)

        /* posts is now full relevenat posts with 
        accurate or missing writer and timeSince 
        tags sorted by the time they where created newest first */


        //Setting error var to empty if there is no error
        if(!req.params.error) req.params.error = ""

        //rendering room.pug
        res.render("room", {
            pageTitle: room.title,
            id: req.params.id,
            posts: posts,
            error: req.params.error
        })

    } 
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    }
})

//Create post
app.post("/room/:id", async (req,res) => {
    try {

        const id = req.params.id

        if(!req.session.loggedIn) return res.redirect("/room/" + id + "/Not logged in")

        //Declaring variables
        const writer = req.session.userId
        const text = req.body.text
        if(text.length > 300) return res.redirect("/room/" + id + "?error=Text can't be longer than 300 characters")
        const timeSince = Date.now()
        let post = {"text": text, "id": id, "writer": writer, "timeSince": timeSince}
        let posts = JSON.parse(await fs.readFile("posts.json"))
        let roomList = JSON.parse(await fs.readFile("rooms.json"))

        currentRoom = roomList.find(c => c.id == id)


        //Adding new room
        posts.unshift(post)

        //Saving new list
        await fs.writeFile("posts.json", JSON.stringify(posts, null, 3))

        currentRoom.timeLastMessage = Date.now()

        //Kolla och sätt mängden posts varje rum har
        roomList.forEach(i => {
            i.posts = posts.filter(p => p.id == i.id).length
        });

        //Sortera rummen med mängden posts
        roomList.sort((a,b) => {
            if (a.posts > b.posts) return -1
            if (a.posts < b.posts) return 1
            if (a.posts == b.posts) return 0
        });

        
        await fs.writeFile("rooms.json", JSON.stringify(roomList, null, 3))

        //Sending user back to home page
        res.redirect("/room/" + id)
    }
    catch (error){
        console.error(error)
        res.status(500).send("Error loading")
    } 
})