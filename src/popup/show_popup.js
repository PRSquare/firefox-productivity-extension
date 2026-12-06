const translationEng = new Map ([
  ['no-tasks', 'There is actually no tasks!'],
  ['enjoy-web', 'You can enjoy scrolling the web. Yet it would be nice to add tasks in the extension menu to not waste your precious time.'],
  ['cosing-in', 'closing in '],
  ['forget-to-do', "Hey, forget to do something?"],
  ['heres-list', "here's the list of incopleete tasks you have:"],
]);

const translationRus = new Map ([
  ['no-tasks', 'Ничего себе, все задачи сделаны!'],
  ['enjoy-web', 'Наслаждайся сколлингом. Но было бы неплохо добавить несколько задач чтобы не тратить попусту своё драгоценное время.'],
  ['cosing-in', 'закроюсь через '],
  ['forget-to-do', "Эй, ты забыл кое-что сделать."],
  ['heres-list', "Вот список задач, которые нужно закончить:"],
]);

let t = translationEng;

const hostname = window.location.href;
let popupHandler = null;

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const isoString = date.toISOString();
  return isoString.substring(0, isoString.indexOf("T"));
}

function urlsEqual(curUrl, targetUrl) {
  const targetUrlFormated = targetUrl.replace(/https?:\/\//, '').replace(/^www./, '');
  const curUrlFormated = curUrl.replace(/https?:\/\//, '').replace(/^www./, '').substring(0, targetUrlFormated.length); // if target url includes path cut current string to the appropriate length
  
  return targetUrlFormated == curUrlFormated;
}

function taskItem(task) {
  const el = document.createElement("li");
  el.style.display = "flex";
  el.style.justifyContent = "space-between";
  const textElement = document.createElement("span");
  textElement.textContent = task.task;

  const createdAtText = formatDate(task.createdAt);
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

function tasksListItems(tasks) {
  return tasks.map(task => taskItem(task));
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

async function getSetting(name) {
  return await browser.runtime.sendMessage({
	type: "getSetting",
	name: name
  });
}


async function displayWidget() {
  const showWhenNoTasks = await getSetting('show-when-no-tasks').then(data => data.value);
  const lang = await getSetting('language').then(data => data.value);
  console.log(lang);
  
  switch (lang) {
  case 'eng':
	t = translationEng;
	break;
  case 'rus':
	t = translationRus;
	break;
  }
  
  const websites = await getWebsites();
  if (websites.find(target => urlsEqual(hostname, target.url))) {
	constructWidget(showWhenNoTasks);
  }
}

function noTasksLabel() {
  const container = document.createElement("div");
  container.textAlign = 'center';
  const header = document.createElement("h3");
  header.textContent = t.get('no-tasks')
  const suggestion = document.createElement("p");
  suggestion.textContent = t.get('enjoy-web');
  container.append(header, suggestion);
  return container;
}

function hidePopup() {
  if (!popupHandler) return;
  popupHandler.style.display = "none";
}

let closingInInterval = null;

function stopClosing() {
  if (closingInInterval !== null) clearInterval(closingInInterval);
  closingInInterval = null;
}

function runClosing(timerEl, timeoutSec) {
  let closingIn = timeoutSec;
  closingInInterval = setInterval(() => {
	if (timerEl) timerEl.textContent = closingIn;
	closingIn -= 1;
	if (closingIn <= 0) {
	  hidePopup();
	  stopClosing();
	}
  }, 1000);
}

async function constructTasksList(taskListElement, tasks) {
  console.log(tasks);
  if (tasks.length == 0) {
	taskListElement.innerHTML = '';
	taskListElement.appendChild(noTasksLabel())

	const timerLabel = document.createElement("span");
	timerLabel.textContent = t.get('cosing-in');
	const timerCountdown = document.createElement("span");
	const timeoutSec = 5;
	timerCountdown.textContent = timeoutSec;
	runClosing(timerCountdown, timeoutSec);
	timerLabel.appendChild(timerCountdown);
	taskListElement.appendChild(timerLabel);
	return;
  }
  stopClosing(); // stop closing in case there is any tasks (will do nothing if isn't closing anyway)
  displayTasks(taskListElement, tasks);
}

function displayTasks(taskListElement, tasksData) {
  taskListElement.innerHTML = '';
  taskListElement.append(...tasksListItems(tasksData));
}

async function constructWidget(showWhenNoTasks) {  
  headerText = t.get('forget-to-do');
  text = t.get('heres-list');
  const bgColor = "#000d";
  const popUpMessageBgColor = "#212121";
  const borderColor = "#e3e3e3";
  const popUpMessageTextColor = "#f1f1f1";
  const popup = document.createElement("div");

  popupHandler = popup;
  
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

  const tasks = await getTasks();

  if (tasks.length == 0 && !showWhenNoTasks) {
	popup.style.display = none;
	return;
  }
  
  constructTasksList(taskList, tasks);

  messageBox.appendChild(closeButton(popup), 3000);
  messageBox.appendChild(messageHeader);
  messageBox.appendChild(messageText);
  messageBox.appendChild(taskList);
  popup.appendChild(messageBox);
  document.body.appendChild(popup);

  browser.runtime.onMessage.addListener((message) => {
	if (message.type === "updateTasks") {
	  if(!message.data) {
		console.error("updateTasks message: empty data");
		return {ok: false};
	  }
	  displayTasks(taskList, message.data);
	  return {ok: true};
	}
  });
}

browser.runtime.onMessage.addListener((message) => {
  if (message.type === "updateWebsites") {
	if(!message.data) {
	  console.error("updateWebsites message: empty data");
	  return {ok: false};
	}
	
	if (!popupHandler && message.data.find(item => urlsEqual(hostname, item.url))) {
	  constructWidget();
	}
	if (popupHandler && !message.data.find(item => urlsEqual(hostname, item.url))) {
	  hidePopup();
	}
	
	return {ok: true};
  }
});


displayWidget();
