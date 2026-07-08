const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addTask");

const todo = document.getElementById("todo");
const progress = document.getElementById("progress");
const done = document.getElementById("done");

addBtn.addEventListener("click", addTask);

function addTask() {

    const text = input.value.trim();

    if(text === "") return;

    const card = createCard(text);

    todo.appendChild(card);

    input.value = "";

}

function createCard(text){

    const card = document.createElement("div");
    card.className = "card";

    const p = document.createElement("p");
    p.innerText = text;

    const actions = document.createElement("div");
    actions.className = "actions";

    const edit = document.createElement("button");
    edit.innerText = "Edit";

    const del = document.createElement("button");
    del.innerText = "Delete";

    const left = document.createElement("button");
    left.innerText = "←";

    const right = document.createElement("button");
    right.innerText = "→";

    edit.addEventListener("click", ()=>{

        const newText = prompt("Edit Task", p.innerText);

        if(newText){
            p.innerText = newText;
        }

    });

    del.addEventListener("click", ()=>{

        card.remove();

    });

    left.addEventListener("click", ()=>{

        if(card.parentElement.id==="progress"){
            todo.appendChild(card);
        }

        else if(card.parentElement.id==="done"){
            progress.appendChild(card);
        }

    });

    right.addEventListener("click", ()=>{

        if(card.parentElement.id==="todo"){
            progress.appendChild(card);
        }

        else if(card.parentElement.id==="progress"){
            done.appendChild(card);
        }

    });

    actions.appendChild(edit);
    actions.appendChild(del);
    actions.appendChild(left);
    actions.appendChild(right);

    card.appendChild(p);
    card.appendChild(actions);

    return card;

}