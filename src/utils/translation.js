const translationEng = new Map ([
  ['Productivity extension', 'Productivity extension'],
  ['Settings', 'Settings'],
  ['Main settings', 'Main settings'],
  ['Theme', 'Theme'],
  ['Dark', 'Dark'],
  ['Light', 'Light'],
  ['Language', 'Language'],
  ['Show pop-up when no tasks', 'Show pop-up when no tasks'],
  ['Websites', 'Websites'],
  ['Match full path', 'Match full path'],
  ['bad websites', 'bad websites'],
  ['Tasks', 'Tasks'],
  ['active tasks', 'active tasks'],
  ['complete tasks', 'complete tasks'],
  ['Enter the website url', 'Enter the website url'],
  ['Task description', 'Task description'],
  ['Add website', 'Add website'],
  ['Add task', 'Add task'],
]);

const translationRus = new Map ([
  ['Productivity extension', 'Продуктивная утилита'],
  ['Settings', 'Настройки'],
  ['Main settings', 'Основные настройки'],
  ['Theme', 'Тема'],
  ['Dark', 'Тёмная'],
  ['Light', 'Светлая'],
  ['Language', 'Язык'],
  ['Show pop-up when no tasks', 'Показывать окно когда нет задач'],
  ['Websites', 'Сайты'],
  ['Match full path', 'Сверять полный путь'],
  ['bad websites', 'Отвлекающие вебсайты'],
  ['Tasks', 'Задачи'],
  ['active tasks', 'активные задачи'],
  ['complete tasks', 'завершенные задачи'],
  ['Enter the website url', 'Введите url сайта'],
  ['Task description', 'Описание задачи'],
  ['Add website', 'Добавить вебсайт'],
  ['Add task', 'Добавить задачу'],
]);

function translateAll(lang) {
  let t = translationEng;
  switch (lang) {
  case 'eng':
	t = translationEng;
	break;
  case 'rus':
	t = translationRus;
	break;
  default:
	console.warn('unsupported lang');
  }

  const elements = document.querySelectorAll('.t');

  // this mess is here to not put additional attributes in html files (even though it might be more correct). Yes, I'm just being lazy
  elements.forEach(el => {
	let key = el.translationKey ? el.translationKey : el.textContent;
	const translation = t.get(key);
	if (translation) {
	  el.textContent = translation;
	  el.translationKey = key;
	}
	if (el.placeholder) {
	  let key = el.translationKey ? el.translationKey : el.placeholder;
	  const translation = t.get(key);
	  if (translation) {
		el.placeholder = translation;
		el.translationKey = key;
	  }
	}
  });
}
