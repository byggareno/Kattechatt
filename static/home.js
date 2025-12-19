const showUserButton = document.querySelector("#userListToggle")
const UserButtonH2 = showUserButton.firstChild

console.log(UserButtonH2)


const userListDiv = document.querySelector("#userListDiv")

let showingUsers = false


if(document.querySelector("#showListAtStart").textContent == "true"){
    showingUsers = true

}
else{
    showingUsers = false

}

if(showingUsers){
    UserButtonH2.textContent = "hide user list"
    userListDiv.classList.remove("hidden")
    showingUsers = true
}
else{
    UserButtonH2.textContent = "show user list"
    userListDiv.classList.add("hidden")
    showingUsers = false
}


showUserButton.addEventListener("click", ()=> {

    console.log(showingUsers)

    if(!showingUsers){
        UserButtonH2.textContent = "hide user list"
        userListDiv.classList.remove("hidden")
        showingUsers = true
    }
    else{
        UserButtonH2.textContent = "show user list"
        userListDiv.classList.add("hidden")
        showingUsers = false
    }





})
