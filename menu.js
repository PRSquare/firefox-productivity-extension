const tasksMenuMessage = document.querySelector("#add-task-msg");
const taskInput = document.querySelector("#task-input");
const addTaskButton = document.querySelector("#add-task");

const websiteMenuMessage = document.querySelector("#add-website-msg");
const websiteFullPathCheckbox = document.querySelector("#full-url-path");
const addWebsiteButton = document.querySelector("#add-website");
const websiteUrlInput = document.querySelector("#website-url-input");
const messageBoxes = document.querySelectorAll(".message");

const websitesList = document.querySelector("#websites-list");
const tasksList = document.querySelector("#tasks-list");

function showMessageBoxes() {
  messageBoxes.forEach(mb => mb.style.display = "block");
}

function hideMessageBoxes() {
  messageBoxes.forEach(mb => mb.style.display = "none");
}

const msgTypeError = "error";
const msgTypeSuccess = "success";

let websiteMenuTimeout = null;
let tasksMenuTimeout = null;

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const isoString = date.toISOString();
  return isoString.substring(0, isoString.indexOf("T"));
}

function tasksMenuShowMessage(msg, type, delay=3000) {
  if (!tasksMenuMessage) {
	console.warn("tasks menu message area is missing");
	return;
  }

  showMessageBoxes();
  if (type == msgTypeError) {
	tasksMenuMessage.style.color = "red";
  }
  if (type == msgTypeSuccess) {
	tasksMenuMessage.style.color = "lightgreen";
  }
  tasksMenuMessage.textContent = msg;
  if (tasksMenuTimeout) {
	clearTimeout(tasksMenuTimeout);
  }

  tasksMenuTimeout = setTimeout(() => {
	tasksMenuMessage.innerHTML = '';
	hideMessageBoxes();
  }, delay);
}

function websiteMenuShowMessage(msg, type, delay=3000) {
  if (!websiteMenuMessage) {
	console.warn("website menu message area is missing");
	return;
  }

  showMessageBoxes();
  if (type == msgTypeError) {
	websiteMenuMessage.style.color = "red";
  }
  if (type == msgTypeSuccess) {
	websiteMenuMessage.style.color = "lightgreen";
  }
  websiteMenuMessage.textContent = msg;
  if (websiteMenuTimeout) {
	clearTimeout(websiteMenuTimeout);
  }

  websiteMenuTimeout = setTimeout(() => {
	websiteMenuMessage.innerHTML = '';
	hideMessageBoxes();
  }, delay);
}

async function handleAddWebsite() {
  try {
	const urlString = websiteUrlInput.value;
	const url = new URL(urlString);
	const doIncludePath = websiteFullPathCheckbox.checked;

	const fullUrl = `${url.hostname}${doIncludePath ? url.pathname : ''}`;
	
	const result = await saveWebsite(fullUrl);
	if (!result.ok) {
	  console.error(result);
	  websiteMenuShowMessage("failed to add url", msgTypeError);
	  return;
	}

	updateWebsitesList();
	
	websiteMenuShowMessage("url added to badies list", msgTypeSuccess);
  } catch (err) {
	if (err instanceof TypeError) {
	  websiteMenuShowMessage("invalid url", msgTypeError);
	} else {
	  websiteMenuShowMessage("unknown error", msgTypeError);
	  console.error(err);
	}
  }
}

async function handleAddTask() {
  try {
	const task = taskInput.value.trim();
	if (!task) {
	  tasksMenuShowMessage("task description is empty", msgTypeError);
	  return;
	}

	const result = await saveTask(task);2
	if (!result.ok) {
	  console.error(result);
	  tasksMenuShowMessage("failed to add url", msgTypeError);
	  return;
	}

	updateTasksList();
	
	tasksMenuShowMessage("task added", msgTypeSuccess);
	
  } catch (err) {
	tasksMenuShowMessage("unknown error", msgTypeError);
	console.error(err);
  }
}

async function getWebsites() {
  return await browser.runtime.sendMessage({
	type: "getWebsites",
  });
}

async function getTasks() {
  return await browser.runtime.sendMessage({
	type: "getTasks",
  });
}

async function saveWebsite(url) {
  return await browser.runtime.sendMessage({
	type: "saveWebsite",
	url: url,
  });
}

async function saveTask(description) {
  return await browser.runtime.sendMessage({
	type: "saveTask",
	value: description,
  });
}


async function deleteWebsite(websiteId) {
  return await browser.runtime.sendMessage({
	type: "deleteWebsite",
	value: websiteId,
  });
}

async function deleteTask(taskId) {
  return await browser.runtime.sendMessage({
	type: "deleteTask",
	value: taskId,
  });
}

function websiteListItem(data) {
  const container = document.createElement("div");
  container.style.display = "flex";
  container.style.justifyContent = "space-between";
  container.style.gap = "4px"

  const label = document.createElement("span");
  label.textContent = data.url;
  
  const del = document.createElement("img");
  del.src = browser.runtime.getURL("icons/trash-bin.svg");
  del.color = 'red';
  del.alt = 'delete';
  del.width = 14;
  del.textDecoration = 'underline';
  del.addEventListener('click', async () => {
	const result = await deleteWebsite(data.id);
	if (!result.ok) {
	  console.error(result);
	  websiteMenuShowMessage("failed to remove website", msgTypeError);
	}
	await updateWebsitesList();
  });
  
  container.append(label, del);

  return container;
}

function taskListItem(data) {
  const container = document.createElement("div");
  container.style.display = "flex";
  container.style.justifyContent = "space-between";
  container.style.gap = "4px"

  const taskContainer = document.createElement("div");
  taskContainer.style.display = "flex";
  taskContainer.style.justifyContent = "space-between";
  taskContainer.style.flexGrow = 1;
  container.style.gap = "4px"
  
  const label = document.createElement("span");
  label.textContent = data.task;
  
  const createdAtText = formatDate(data.createdAt);
  const time = document.createElement("time");
  time.dateTime = createdAtText;
  time.textContent = createdAtText;

  const del = document.createElement("img");
  del.src = browser.runtime.getURL("icons/ok.svg");
  del.width = 14;
  del.color = 'lightgreen';
  del.alt = 'done';
  del.textDecoration = 'underline';
  del.addEventListener('click', async () => {
	const result = await deleteTask(data.id);
	if (!result.ok) {
	  console.error(result);
	  ("failed to remove task", msgTypeError);
	}
	await updateTasksList();
  });

  taskContainer.append(label, time);
  container.append(taskContainer, del);
  
  return container;
}

async function updateWebsitesList() {
  if (!websitesList) {
	console.error("no #websites-list element");
	return;
  }
  const websites = await getWebsites().then(websites => websites.map(websiteListItem));
  websitesList.innerHTML = '';
  websitesList.append(...websites);
}

async function updateTasksList() {
  if (!tasksList) {
	console.error("no #tasks-list element");
	return;
  }
  const tasks = await getTasks().then(tasks => tasks.map(taskListItem));
  tasksList.innerHTML = '';
  tasksList.append(...tasks);
}

async function init() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  websiteUrlInput.value = tab.url;

  updateWebsitesList();
  updateTasksList();
}

init()
addWebsiteButton.addEventListener("click", event => { handleAddWebsite(); });
addTaskButton.addEventListener("click", event => { handleAddTask(); })
