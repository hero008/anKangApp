import myStorage from '@react-native-async-storage/async-storage'
module.exports={
    saveStorage(key,value){
        myStorage.setItem(key,value)
    },
    async getStorage(key){
        let result =await myStorage.getItem(key)
        return result
    },
    async getStorageJson(key){
        let result =await myStorage.getItem(key)
        return JSON.parse(result)
    },
    removeStorage(key){
        myStorage.removeItem(key)
    }
}