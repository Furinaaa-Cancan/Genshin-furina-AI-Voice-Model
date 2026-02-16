// Diagnostic script to find duplicate IDs in the current page
// Run this in the browser console to identify duplicate form field IDs

(function checkDuplicateIds() {
    console.log('🔍 Checking for duplicate IDs...\n');
    
    // Get all elements with IDs
    const allElements = document.querySelectorAll('[id]');
    const idMap = new Map();
    const duplicates = new Map();
    
    // Track all IDs
    allElements.forEach(element => {
        const id = element.id;
        if (idMap.has(id)) {
            if (!duplicates.has(id)) {
                duplicates.set(id, [idMap.get(id)]);
            }
            duplicates.get(id).push(element);
        } else {
            idMap.set(id, element);
        }
    });
    
    // Report results
    if (duplicates.size === 0) {
        console.log('✅ No duplicate IDs found!');
    } else {
        console.error(`❌ Found ${duplicates.size} duplicate ID(s):\n`);
        
        duplicates.forEach((elements, id) => {
            console.group(`Duplicate ID: "${id}" (${elements.length + 1} instances)`);
            elements.forEach((el, index) => {
                console.log(`Instance ${index + 1}:`, el);
                console.log('  Tag:', el.tagName);
                console.log('  Class:', el.className);
                console.log('  Name:', el.name || 'N/A');
                console.log('  Parent:', el.parentElement.tagName, el.parentElement.className);
                console.log('---');
            });
            console.groupEnd();
        });
    }
    
    // Check form fields specifically
    console.log('\n📋 Form field IDs:');
    const formFields = document.querySelectorAll('input[id], textarea[id], select[id]');
    const formFieldIds = Array.from(formFields).map(f => ({
        id: f.id,
        name: f.name,
        type: f.type || f.tagName,
        tag: f.tagName
    }));
    console.table(formFieldIds);
    
    return {
        totalElements: allElements.length,
        uniqueIds: idMap.size,
        duplicates: Array.from(duplicates.keys()),
        formFields: formFieldIds
    };
})();
