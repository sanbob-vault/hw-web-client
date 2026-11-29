import './style.css';
import type { AppState, Task, Elements } from './types';

// Типизированное получение элемента по селектору
function getElement<T extends HTMLElement>(
    selector: string,
    parent: ParentNode = document
): T {
    const element = parent.querySelector<T>(selector);

    if (!element) {
        throw new Error(`Не найден элемент: ${selector}`);
    }

    return element;
}

function main(): void {

    const state: AppState = {
        tasks: [],
        editorState: {mode: 'hidden'},
    };

    const elements: Elements = {
        // Карточка для изменения / создания новых элементов
        list: getElement<HTMLUListElement>('[data-js-todo-list]'),
        createBtn: getElement<HTMLButtonElement>('[data-js-todo-create]'),

        editor: getElement<HTMLElement>('[data-js-editor]'),
        form: getElement<HTMLFormElement>('[data-js-editor-form]'),
        input: getElement<HTMLInputElement>('[data-js-editor-input]'),
        cancelBtn: getElement<HTMLButtonElement>('[data-js-editor-cancel]'),
        // Список и шаблон задачи
        template: getElement<HTMLTemplateElement>('[data-js-task-template]')
    };
    
    function renderList(): void {
        elements.list.innerHTML = '';
        // Виртуальный элемент, в который собираем все задачи для отрисовки
        const fragment = document.createDocumentFragment();

        state.tasks.forEach((task: Task) => {

                const clone = elements.template.content.cloneNode(true) as DocumentFragment;
                const taskItem = getElement<HTMLLIElement>('[data-js-task]', clone);
                
                taskItem.dataset.id = task.id;

                const taskText = getElement<HTMLElement>('[data-js-task-text]', taskItem);
                const taskCheckbox = getElement<HTMLInputElement>('[data-js-task-checkbox]', taskItem);
                taskText.textContent = task.text;
                taskCheckbox.checked = task.completed;

                fragment.appendChild(clone);
        });
        // Отрисовываем разом
        elements.list.appendChild(fragment);
    }

    // Отправка формы редактирования / создания задачи
    elements.form.addEventListener('submit', (event: SubmitEvent) => {
            event.preventDefault();
            
            const newTaskText = elements.input.value.trim();
            if (!newTaskText) return;

            const newTaskItem: Task = {
                id: crypto.randomUUID(),
                text: newTaskText,
                completed: false
            }
            state.tasks.push(newTaskItem);

            elements.input.value = '';
    
            renderList();
    });

    // Удаление задачи
    elements.list.addEventListener('click', (event: MouseEvent) => {
        if (!(event.target instanceof HTMLElement)) return;

        const deleteButton = event.target.closest('[data-js-task-delete]');
        if (!deleteButton) return;

        const taskItem = deleteButton.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;
        
        state.tasks = state.tasks.filter((task) => task.id !== taskId);
        renderList();
    });
    
    // Выполнение задачи
    elements.list.addEventListener('change', (event: Event) => {
        if (!(event.target instanceof HTMLInputElement)) return;
        
        if (!event.target.matches('[data-js-task-checkbox]')) return;
        
        const taskItem = event.target.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;

        const targetTask = state.tasks.find((task) => task.id === taskId);
        if (!targetTask) return;

        targetTask.completed = event.target.checked;
    });

    // Первичное мутирование
    renderList();
}


main();
