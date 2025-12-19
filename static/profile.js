var editingProfile = false

if(document.querySelector("#editProfile")){
document.querySelector("#editProfile").addEventListener("click", (el) => {
    console.log("EditIsClicked")

    if(editingProfile){
        editingProfile = false
    }
    else{
        editingProfile = true
    }

    if(editingProfile){
        document.querySelector("#pageTitle").setAttribute("contentEditable",true)
        document.querySelector("#pageTitle").className = "editing"

        document.querySelector("#editProfileh3").innerHTML = "Cancel"

        document.querySelector("#profileBio").setAttribute("contentEditable",true)
        document.querySelector("#profileBio").className = "editing"
        
        document.querySelector("#saveButton").className = "noClass"

        document.querySelector("#fileUpload").className ="noClass"
        document.querySelector("#saveProfilePic").className = "noClass"    

        document.querySelectorAll(".HiddenToggleInput").forEach(element => {
            element.classList.remove("hidden")
        });


        update("#inputBio", "#profileBio")
        update("#inputName", "#pageTitle")
    }
    else{
        document.querySelector("#pageTitle").setAttribute("contentEditable",false)
        document.querySelector("#pageTitle").className = "noClass"

        document.querySelector("#editProfileh3").innerHTML = "Edit Profile"

        document.querySelector("#profileBio").setAttribute("contentEditable",false)
        document.querySelector("#profileBio").className = "noClass"        
        
        document.querySelector("#saveButton").className = "hidden" 
        
        document.querySelector("#fileUpload").className = "hidden"    
        document.querySelector("#saveProfilePic").className = "hidden"    
        
        document.querySelectorAll(".HiddenToggleInput").forEach(element => {
            element.classList.add("hidden")
        });
    }
    
});
}

document.querySelector("#pageTitle").addEventListener("keyup", ()=>{update("#inputName", "#pageTitle")})


document.querySelector("#profileBio").addEventListener("keyup", ()=>{update("#inputBio", "#profileBio")})

function update(id, id2){
    document.querySelector(id).value = document.querySelector(id2).innerHTML
    console.log(id)
    console.log(document.querySelector(id))
    console.log(document.querySelector(id).value)
    console.log(document.querySelector(id2).innerHTML)
}

img = document.querySelector("#mainProfilePic")
var r = document.querySelector(':root');
var rs = getComputedStyle(r)

var r = document.querySelector(':root');
var rs = getComputedStyle(r)
r.style.setProperty("--MainXOffset",document.querySelector("#XOffsetSlider").value/20 + "vh")
r.style.setProperty("--MainYOffset",document.querySelector("#YOffsetSlider").value/8 + "vh")
r.style.setProperty("--MainZOffset",(document.querySelector("#ZOffsetSlider").value/20))


document.querySelectorAll(".offsetSlider").forEach(element => {
    element.addEventListener("change", el => {

        console.log(el)
        console.log(el.target.value)
        console.log(el.target.name)
        console.log(img)
        document.querySelector("#" + el.target.name).textContent = el.target.name + " " + el.target.value
        //document.querySelector("#mainProfilePic").
        r.style.setProperty("--MainXOffset",document.querySelector("#XOffsetSlider").value/20 + "vh")
        r.style.setProperty("--MainYOffset",document.querySelector("#YOffsetSlider").value/8 + "vh")
        r.style.setProperty("--MainZOffset",document.querySelector("#ZOffsetSlider").value/20)

        console.log(rs.getPropertyValue("--MainYOffset"))
        
    })
});

//"h3OffsetY"
