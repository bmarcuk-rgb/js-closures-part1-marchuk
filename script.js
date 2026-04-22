// =====================================
// 📦 ФАБРИКА ЛІЧИЛЬНИКІВ (Замикання)
// =====================================

const buildCounter = (startValue = 0) => {
    let state = startValue; 
    return {
        add: () => ++state,
        sub: () => --state,
        current: () => state
    };
};

const initLimitedCounter = (startValue = 0, floor = 0, ceil = 5) => {
    let state = startValue;
    return {
        add: () => {
            if (state >= ceil) throw new Error("Ліміт перевищено!");
            return ++state;
        },
        sub: () => {
            if (state <= floor) throw new Error("Нижній поріг!");
            return --state;
        },
        current: () => state
    };
};

const stepCounterMaker = (startValue = 0, stepSize = 5) => {
    let state = startValue;
    return {
        add: () => { state += stepSize; return state; },
        sub: () => { state -= stepSize; return state; },
        current: () => state
    };
};

const trackerCounter = (trackerName, startValue = 0) => {
    let state = startValue;
    let log = [`[${trackerName}] Старт з ${startValue}`];
    
    return {
        add: () => { state++; log.push(`Вгору ⬆️ (${state})`); return state; },
        sub: () => { state--; log.push(`Вниз ⬇️ (${state})`); return state; },
        current: () => state,
        getLog: () => [...log] // Імутабельна копія історії
    };
};

// =====================================
// 🖥 ІНТЕГРАЦІЯ З UI
// =====================================

const uiBasic = buildCounter();
document.getElementById('btnBasicAdd').onclick = () => document.getElementById('valBasic').innerText = uiBasic.add();
document.getElementById('btnBasicSub').onclick = () => document.getElementById('valBasic').innerText = uiBasic.sub();

const uiLimit = initLimitedCounter(0, 0, 5);
const errBlock = document.getElementById('errLimit');
const handleLimit = (method) => {
    try {
        errBlock.innerText = '';
        document.getElementById('valLimit').innerText = uiLimit[method]();
    } catch (e) {
        errBlock.innerText = e.message;
    }
};
document.getElementById('btnLimitAdd').onclick = () => handleLimit('add');
document.getElementById('btnLimitSub').onclick = () => handleLimit('sub');

const uiStep = stepCounterMaker(0, 5);
document.getElementById('btnStepAdd').onclick = () => document.getElementById('valStep').innerText = uiStep.add();
document.getElementById('btnStepSub').onclick = () => document.getElementById('valStep').innerText = uiStep.sub();

const uiNamed = trackerCounter("Головний", 0);
const handleNamed = (method) => {
    document.getElementById('valNamed').innerText = uiNamed[method]();
    const historyHtml = uiNamed.getLog().join('<br>');
    const logBox = document.getElementById('logNamed');
    logBox.innerHTML = historyHtml;
    logBox.scrollTop = logBox.scrollHeight;
};
document.getElementById('btnNamedAdd').onclick = () => handleNamed('add');
document.getElementById('btnNamedSub').onclick = () => handleNamed('sub');
handleNamed('current');

// =====================================
// ⚙️ СИСТЕМА ТЕСТУВАННЯ
// =====================================

document.getElementById('runTestsBtn').onclick = () => {
    const results = [];
    const check = (condition, description) => {
        results.push(`<div class="${condition ? 'test-pass' : 'test-fail'}">${condition ? '✔' : '✖'} ${description}</div>`);
    };

    const testCounter = buildCounter(5);
    testCounter.add();
    check(testCounter.current() === 6, "Метод add() коректно збільшує значення");
    check(testCounter.state === undefined, "Змінна 'state' є приватною (undefined)");

    const testLimit = initLimitedCounter(4, 0, 5);
    testLimit.add();
    let isErrorCaught = false;
    try { testLimit.add(); } catch(e) { isErrorCaught = true; }
    check(isErrorCaught, "Лімітований лічильник блокує вихід за межі (Throw Error)");

    const testTracker = trackerCounter("Test", 0);
    const fakeLog = testTracker.getLog();
    fakeLog.push("Hack!");
    check(testTracker.getLog().length === 1, "Масив історії захищено від мутацій ззовні");

    const panel = document.getElementById('testPanel');
    panel.innerHTML = `<h3>Результати перевірки:</h3>` + results.join('');
    panel.classList.remove('hidden');
};