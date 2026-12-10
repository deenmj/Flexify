// Only configured public values; missing settings never produce invented contacts.
export const emptyContact={email:'',phone:'',address:'',workingHours:''};
export const publicContact=value=>Object.fromEntries(Object.keys(emptyContact).map(key=>[key,typeof value?.[key]==='string'?value[key].trim():'']));
