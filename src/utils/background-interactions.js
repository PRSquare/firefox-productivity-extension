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

async function getSetting(name) {
  return await browser.runtime.sendMessage({
	type: "getSetting",
	name: name
  });
}

async function saveSetting(name, value) {
  return await browser.runtime.sendMessage({
	type: "setSetting",
	name: name,
	value: value,
  });
}

async function getSettings() {
  return await browser.runtime.sendMessage({
	type: "getSettings",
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
