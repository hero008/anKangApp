
// 高德定位
import React from 'react'
import {
    PermissionsAndroid,
    DeviceEventEmitter,
    Platform
} from 'react-native'
import Util from './utils'
import { init, Geolocation, setInterval,start } from './location'
import {PERMISSIONS,requestMultiple} from 'react-native-permissions'
const key = 'f2529d96cbad28d69b266f0246da5487'

module.exports = {

    initPermission() {
        if(Platform.OS==='android'){
            console.log('=================================')
            PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
            ])
        }else{
            requestMultiple([PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,PERMISSIONS.IOS.LOCATION_ALWAYS]).then(res=>{
                console.log(res)
            })
        }

    },


    init() {
         console.log('init1')
        init({
            android: "8ceda352c7fdf24c70c638a6534dc010",
            ios:"da1f082f7bfbee9fc83f6613f21974ab"
        })
        setInterval(5000)
        start()
    },
    async getCurrentPosition() {
        await init({
            android: "8ceda352c7fdf24c70c638a6534dc010",
            ios:"da1f082f7bfbee9fc83f6613f21974ab"
        })
        return new Promise((resolve) => {
            Geolocation.getCurrentPosition((res) => {
                LOG('=======================', JSON.stringify(res))
                resolve(res)
                // 获取当前坐标地址通知到orderhall.js
                DeviceEventEmitter.emit('getCurrentLocation')
            })
        })
    },
    district(keywords = 100000, subdistrict = 2) {//行政区域查询 默认查询中国 默认返回下两级
        let url = `https://restapi.amap.com/v3/config/district?keywords=${keywords}&subdistrict=${subdistrict}&key=${key}`
        LOG('===>>>>url=====' + url)
        return new Promise((resolve, reject) => {
            fetch(url).then((response) => response.text())
                .then((responseText) => {
                    responseText = JSON.parse(responseText)
                    resolve(responseText)
                })
                .catch((error) => {
                    reject(error);
                });
        })
    },
    routePlan(start, end) {
        let url = `https://restapi.amap.com/v5/direction/driving?key=${key}&origin=${start}&destination=${end}&show_fields=polyline`
        LOG('===>>>>url=====' + url)
        return new Promise((resolve, reject) => {
            fetch(url).then((response) => response.text())
                .then((responseText) => {
                    responseText = JSON.parse(responseText)
                    resolve(responseText)
                })
                .catch((error) => {
                    reject(error);
                });
        })
    }
}
