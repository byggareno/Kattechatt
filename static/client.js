console.log("running Client Js")

document.querySelector("#makePrivateBox").addEventListener("click", (el) => {

    console.log("BoxIsClicked")
    alert("Funtion not implemented")

if(!document.querySelector("#makePrivateBox").checked){
    document.querySelector("#ifPrivate").classList.add("hidden")
}
else{
    document.querySelector("#ifPrivate").classList.remove("hidden")
}

});

