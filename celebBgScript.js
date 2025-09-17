// runs on background script
// does not have access to DOM
// needs to use chrome.scripting to inject code into the page

chrome.contextMenus.onClicked.addListener(celebrateClicked);

// when the 'Celebrate!' is clicked, run random animation
function celebrateClicked(info) {
    if (info.menuItemId === "celebrate") {
        // hide the celebrate context menu while animation running
        chrome.contextMenus.update(info.menuItemId, {visible: false});
        let randomNumber = Math.floor((Math.random() * 3)+1); // random makes it between 0 and 1, *2 makes it between 0 and 3, +1 makes it between 1 and 3, floor makes it between 1 and 3
        switch(randomNumber) {
            case 1:
                beach();
                break;
            case 2:
                fireworks();
                break;
            case 3:
                disco();
                break;
        }
        randomNumber = null; // clear variable so always random
    }
}

// send message to content script to run the chosen animation
function animationAction(whichDo) {
    // searches for tabs in the browser that are active and in the current window
    // function(tabs) is a callback function that runs when the tabs are found, where tabs is an array of found tabs
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs){
        // the content script listens for this message
        chrome.tabs.sendMessage(tabs[0].id, {action: whichDo});
    })
}

// listen for message from content script to show the context menu again
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.message == "showContextMenu")
      chrome.contextMenus.update("celebrate", {visible: true});
});

function beach() {
    animationAction("beach");
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-16.png',
        title: `Notification title`,
        message: "Beach",
        priority: 1
    });
}

function fireworks() {
    animationAction("fireworks");
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-16.png',
        title: `Notification title`,
        message: "Fire",
        priority: 1
    });
}

function disco() {
    animationAction("disco");
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-16.png',
        title: `Notification title`,
        message: "Disco",
        priority: 1
    });
}

// Create the context menu 'Celebrate!' on installation
chrome.runtime.onInstalled.addListener(function() {
    chrome.contextMenus.create({
        id: "celebrate",
        title: "Celebrate!"
    });
});

