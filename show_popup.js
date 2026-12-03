const hostname = new URL(window.location.href).host;
const targetHostsList = [
  "youtube.com",
  "itch.io"
];

function urlsEqual(url1, url2) {
  const cleanUrl1 = url1.replace(/^www./, '');
  const cleanUrl2 = url2.replace(/^www./, '');
  return cleanUrl1 == cleanUrl2;
}

function taskItem(task) {
  const el = document.createElement("li");
  el.style.display = "flex";
  el.style.justifyContent = "space-between";
  const textElement = document.createElement("span");
  textElement.textContent = task.task;

  const createdAt = new Date(task.createdAt);
  const createdAtText = createdAt.toLocaleTimeString("en-US");
  const createdAtElement = document.createElement("time");
  createdAtElement.dateTime = createdAtText;
  createdAtElement.textContent = createdAtText;

  el.appendChild(textElement);
  el.appendChild(createdAtElement);
  
  return el;
}

function closeButton(popUp, delay) {
  const width = 20;
  const el = document.createElement("div");
  el.style.position = "absolute";
  el.style.top = `${parseInt(-width/2)}px`;
  el.style.right = `${parseInt(-width/2)}px`;
  el.style.display = "none";
  
  const img = document.createElement("img");
  img.src = browser.runtime.getURL("icons/cross-white.svg");
  img.width = width;
  img.alt = "close";
  img.color = "white";
  img.style.textDecoration = "underline";
  img.style.cursor = "pointer";
  el.append(img);

  el.appendChild(img);
  
  el.addEventListener("click", (e) => {
	popUp.style.display = "none";
  })

  setTimeout(() => {el.style.display = "block";}, delay);
  
  return el;
}

function generateId(taskString) {
  return digest("SHA-256", `${Date.now()}:${taskString}`);
}

const dbName = "productivity";
const objectStoreName = "tasks";
const idKeyPathName = "id";

async function getTasksData(db) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(objectStoreName, "readonly");
	const store = tx.objectStore(objectStoreName);
	
	const request = store.getAll();

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}

function tasksListItems(tasks) {
  return tasks.map(task => taskItem(task));
}

function loadAndDisplayTasks(taskListElement) {
  const request = indexedDB.open(dbName);
  let db;


  request.onblocked = () => {
	console.warn("Database open is blocked by another open connection.");
  };
  
  request.onupgradeneeded = function() {
	const db = request.result;
	const store = db.createObjectStore(objectStoreName, { keyPath: idKeyPathName, autoIncrement: true });
	const createdAtIndex = store.createIndex("by_created_at", "createdAt");

	// remove later
	store.put({task: "test task 1", createdAt: Date.now()});
	store.put({task: "test task 2", createdAt: Date.now()});
	store.put({task: "test task 3", createdAt: Date.now()});
  };

  request.onerror = function(event) {
	console.error(event.target.error);
	taskListElement
  }
  
  request.onsuccess = async function(event) {
	const db = request.result;
	getTasksData(db).then(data => {
	  taskListElement.innerHTML = '';
	  taskListElement.append(...tasksListItems(data));
	}).catch(error => {console.error(error)})
	
  };
}

if (targetHostsList.find(str => urlsEqual(hostname, str))) {
//if (true) {
  headerText = "Hey, forget to do something?"
  text = "here's the list of incopleete tasks you have:"
  const bgColor = "#000d";
  const popUpMessageBgColor = "#212121";
  const borderColor = "#e3e3e3";
  const popUpMessageTextColor = "#f1f1f1";
  const popup = document.createElement("div");
  Object.assign(popup.style, {
	position: "fixed",
	display: "flex",
	justifyContent: "center",
	alignContent: "center",
	paddingTop: "10%",
	top: 0,
	bottom: 0,
	left: 0,
	right: 0,
	background: bgColor,
	zIndex: 3000, // greater than youtube's search
	fontSize: "large",
  });
  
  const messageBox = document.createElement("div");
  Object.assign(messageBox.style, {
	position: "relative",
	padding: "10px 20px",
	height: "min-content",
	border: `solid 1px ${borderColor}`,
	borderRadius: "5px",
	color: popUpMessageTextColor,
	background: popUpMessageBgColor,
  });

  const messageHeader = document.createElement("h3");
  messageHeader.textContent = headerText;

  const messageText = document.createElement("p");
  messageText.textContent = text;
  messageText.style.marginBottom = "8px";
  
  
  const taskList = document.createElement("ul");
  Object.assign(taskList.style, {
	listStyle: "none",
	display: "flex",
	flexDirection: "column",
	gap: "4px",
  });

  loadAndDisplayTasks(taskList);
  // taskList.append(...taskItems);

  messageBox.appendChild(closeButton(popup), 3000);
  messageBox.appendChild(messageHeader);
  messageBox.appendChild(messageText);
  messageBox.appendChild(taskList);
  popup.appendChild(messageBox);
  document.body.appendChild(popup);
}
