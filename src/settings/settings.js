const themeDarkButton = document.querySelector('#theme-dark-button');
const themeLightButton = document.querySelector('#theme-light-button');
const languageSelect = document.querySelector('#language-select');
const showWhenNoTasks = document.querySelector('#show-when-no-tasks');

const getMaxScrollTexLen = () => 64;

function notifyThemeUpdate() {
  
}

function setThemeSetting(theme) {
  if (!['light', 'dark'].includes(theme)) {
	console.error(`invalid theme value: ${theme}`);
	return;
  }

  saveSetting('theme', theme).then(result => {
	if (!result.ok) console.error(result.reason);
  });

  setTheme(theme);
}

function setShowWhenNoTasks(value = false) {
  saveSetting('show-when-no-tasks', value).then(result => {
	if (!result.ok) console.error(result.reason);
  });
}

function setLanguage(lang) {
  if (!['eng', 'rus'].includes(lang)) {
	console.error('invalid lang value');
	return;
  }

  saveSetting('language', lang).then(result => {
	if (!result.ok) console.error(result.reason);
  });

  translateAll(lang);
}


async function initSettings() {
  const themeSettingVal = await getSetting('theme').then(data => data.value);
  setTheme(themeSettingVal);
  
  const langSettingVal = await getSetting('language').then(data => data.value);
  const showWhenNoTasksVal = await getSetting('show-when-no-tasks').then(data => data.value);

  translateAll(langSettingVal);
  setTheme(themeSettingVal);

  languageSelect.value = langSettingVal;
  showWhenNoTasks.checked = showWhenNoTasksVal;

  themeDarkButton.addEventListener('click', () => {
	setThemeSetting('dark');
  });
  themeLightButton.addEventListener('click', () => {
	setThemeSetting('light');
  });

  showWhenNoTasks.addEventListener('change', (event) => {
	setShowWhenNoTasks(event.target.checked);
  })

  languageSelect.addEventListener('change', (event) => {
	setLanguage(event.target.value);
  })
}

initSettings();
