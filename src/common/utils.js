import React from 'react';
import {
    Dimensions
} from 'react-native'
import Md52 from './md52'
const md5Key = 'cf4a356cfee1ebed6112f9273af7af22'
import Toast from 'react-native-root-toast'
import Sound from 'react-native-sound'
import { CommonActions } from '@react-navigation/native';
module.exports = {
    /*屏幕大小*/
    size: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
    //数据MD5加密
    md5Data(data) {
        let signKey2 = md5Key;
        let str = "";

        for (let i in data) {
            if (i.indexOf('image_file') == -1 && i.indexOf('audio') == -1) {
                str = str + (data[i]);
            }

        }
        let str2 = signKey2 + str;
        return Md52.md5(str2);
    },

    /*
     对从服务器取得的数据进行加密比较
     */
    requestDataMd5(stringValue, signKey) {
        let signKey2 = signKey == null ? md5Key : signKey;
        let requestValue = JSON.parse(stringValue);
        let requestInfo = requestValue['resulet'];
        let requestsign = requestValue['sign'];
        // LOG('服务器返回的加密字符串=='+requestsign);
        let str2 = signKey2 + requestInfo;
        let md5value = Md52.md5(str2);
        if (md5value === requestsign) {

            return true;
        }
        return false;


    },


    toQueryString(obj) {
        return obj ? Object.keys(obj).map(function (key) {
            var val = obj[key];
            if (Array.isArray(val)) {
                return val.map(function (val2) {
                    return encodeURIComponent(key) + '=' + encodeURIComponent(val2);
                }).join('&');
            }
            return encodeURIComponent(key) + '=' + encodeURIComponent(val);
        }).join('&') : '';
    },
    /*
     去除字符串中的空格.如果要出去所有的空格,
     */
    stringTrim(str) {
        let result;
        result = str.replace(/(^\s+)|(\s+$)/g, "");

        return result;
    },
    onToast(msg,duration=1500){
        Toast.show(msg,{position: Toast.positions.CENTER, duration: duration})
    },
    dateFormat(fmt, date) {
        let ret;
        const opt = {
            "Y+": date.getFullYear().toString(),        // 年
            "m+": (date.getMonth() + 1).toString(),     // 月
            "d+": date.getDate().toString(),            // 日
            "H+": date.getHours().toString(),           // 时
            "M+": date.getMinutes().toString(),         // 分
            "S+": date.getSeconds().toString()          // 秒
            // 有其他格式化字符需求可以继续添加，必须转化成字符串
        };
        for (let k in opt) {
            ret = new RegExp("(" + k + ")").exec(fmt);
            if (ret) {
                fmt = fmt.replace(ret[1], (ret[1].length == 1) ? (opt[k]) : (opt[k].padStart(ret[1].length, "0")))
            }

        }
        return fmt;
    },
    getFileName(path){
        if (path != "") {
            var names = path.split("/");
            return names[names.length - 1];
        }
    },
    encryptionPhoneNumber(phone) {
        if (phone.length == 11) {
            let front = phone.substring(0, 3)
            let back = phone.substring(8, 11)
            return front + '****' + back
        } else {
            return phone
        }
    },
    playSound(uri) {
        const sound = new Sound(uri, null, (e) => {
            if (e) {
                return false
            }
            sound.play((success)=>{
                if (success) {
                    LOG('=====>>>>>>  successfully finished playing');
                    sound.release()
                } else {
                    LOG('====>>>>> playback failed due to audio decoding errors');
                }
            })

        })
    }
}