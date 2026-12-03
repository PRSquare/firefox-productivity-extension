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
  el.textContent = task;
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

// if (targetHostsList.find(str => urlsEqual(hostname, str))) {
if (true) {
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
	zIndex: 1000,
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
  
  const taskItems = ["task 1", "task 2", "task 3"].map(task => taskItem(task));
  
  const taskList = document.createElement("ul");
  Object.assign(taskList.style, {
	listStyle: "none",
	display: "flex",
	flexDirection: "column",
	gap: "4px",
  });
  
  taskList.append(...taskItems);

  messageBox.appendChild(closeButton(popup), 3000);
  messageBox.appendChild(messageHeader);
  messageBox.appendChild(messageText);
  messageBox.appendChild(taskList);
  popup.appendChild(messageBox);
  document.body.appendChild(popup);
}
