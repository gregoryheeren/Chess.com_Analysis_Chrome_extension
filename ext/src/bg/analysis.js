chrome.runtime.onMessage.addListener(function(message, sender, sendResponse){
    debuglog('Lichess page received message:', message ? 'PGN data' : 'no data');
    
    // The message is {pgn, orientation}; a bare string is still accepted as the PGN.
    const pgn = (message && typeof message === 'object') ? message.pgn : message;
    const orientation = (message && typeof message === 'object') ? message.orientation : null;
    
    if (!pgn) {
        console.error('[ChessChrome] No PGN data received');
        sendResponse({error: 'No PGN data'});
        return;
    }
    
    // Wait a moment for page to be fully ready
    setTimeout(() => {
        // Try both old and new selectors for compatibility
        const textarea = $("#form3-pgn").length ? $("#form3-pgn") : $("textarea[name='pgn']");
        const checkbox = $("#form3-analyse").length ? $("#form3-analyse") : $("input[name='analyse']");
        const submitButton = $("button:contains('Import game')").length ? 
                             $("button:contains('Import game')") : 
                             $(".submit");
        
        // Set the PGN text
        if (textarea.length) {
            textarea.val(pgn);
            // Trigger change event to ensure Lichess recognizes the input
            textarea.trigger('change');
            textarea.trigger('input');
            debuglog('PGN text set in textarea');
        } else {
            console.error('[ChessChrome] Could not find PGN textarea');
        }
        
        // Check the analyse checkbox
        if (checkbox.length) {
            checkbox.prop("checked", true);
            checkbox.trigger('change');
            debuglog('Analyse checkbox checked');
        } else {
            console.error('[ChessChrome] Could not find analyse checkbox');
        }
        
        // Remember the colour to show at the bottom; lichess-orientation.js
        // applies it once the import redirects to the game page.
        try {
            if (orientation === 'black' || orientation === 'white') {
                sessionStorage.setItem('chessChromeOrientation',
                    JSON.stringify({orientation, time: Date.now()}));
            } else {
                sessionStorage.removeItem('chessChromeOrientation');
            }
        } catch (e) {
            console.error('[ChessChrome] Could not store orientation:', e);
        }

        // Click the submit button
        setTimeout(() => {
            if (submitButton.length) {
                submitButton[0].click();
                debuglog('Submit button clicked');
            } else {
                console.error('[ChessChrome] Could not find submit button');
            }
        }, 100);
    }, 200);
    
    sendResponse({success: true});
    return true; // Keep message channel open for async response
});

function debuglog(...args)
{
    const logDebugMessages = false;
    if (logDebugMessages) {
        console.log('[ChessChrome]', ...args);
    }
}
