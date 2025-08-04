// const DOMAIN = 'https://sadadmin.gaoxingkeji.cn/api/'
// const DOMAIN = 'https://admin-test.gaoxingkeji.cn/api/'
// const DOMAIN = 'https://ankang.h5.qumall.qushiyun.com/api/'
// const DOMAIN = 'https://ankang.qushiyun.com/api/'
const DOMAIN = 'https://jk.jinkangchuxing.com/api/'

import Util from './utils'
import MyStroage from './myStorage'
import { DeviceEventEmitter } from 'react-native'
import { CommonActions } from "@react-navigation/native";

//延时函数
const delay = (timeout = 30000) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            reject('请求网络超时')
        }, timeout)
    })
}


//race方法
const _fetch = (fetchPromise, timeout) => {
    return Promise.race([fetchPromise, delay(timeout)])
}

const request = async (url, data = {}, method = "GET") => {
    let userData = await MyStroage.getStorageJson('userData')

    if (userData && !data['motorman_sn']) {
        data['motorman_sn'] = userData.motorman_sn
    }
    if (userData && !data['motorman_id']) {
        data['motorman_id'] = userData.id
    }
    data['t'] = Date.parse(new Date());
    let md5sign = Util.md5Data(data);
    let requestData = Util.toQueryString(data);
    url = DOMAIN + url
    let options

    if (method === 'GET') {
        url = url + '?' + requestData + '&sign=' + md5sign;
        options = {
            method: method,
            headers: {
                'Accept': 'application/json, text/plain, */*',
                'Content-Type': 'application/json'
            }
        }
        LOG('======接口======', url)
    } else {
        data['sign'] = md5sign
        let formData = new FormData();
        for (let keyName in data) {
            formData.append(keyName, data[keyName]);
        }
        LOG('======formData===', formData)
        options = {
            method: method,
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            body: formData,
        };

    }

    return new Promise((resolve, reject) => {
        fetch(url, options).then((response) => response.text())
            .then((responseText) => {
                let rrs = JSON.parse(responseText);
                let data = JSON.parse(rrs.resulet)
                LOG(url, '=======返回结果', data)
                if (data.status == -1) {
                    // token 过期通知,跳转到登录
                    DeviceEventEmitter.emit('tokenErr')
                    MyStroage.removeStorage('userData')
                } else {
                    resolve(data);
                }

            })
            .catch((error) => {
                reject(error);
            });
    })
}

const _fetchJava = async (url, data = {}, method = 'GET') => {
    let userData = await MyStroage.getStorageJson('userData')
    let header = {
        'content-type': 'application/json',
        uid: userData.motorman_sn,
        site: "1746053256909688832",
    }
    let _url = 'https://api.qumall.qushiyun.com/das' + url
    options = {
        method: method,
        headers: header,
    };
    let requestData = Util.toQueryString(data);
    if (method == 'POST') {
        options.body = JSON.stringify(data)
    }
    if (method == 'GET' && requestData) {
        _url = _url + '?' + requestData
    }
    LOG('====分销==options===', JSON.stringify(options))
    LOG('分销======>>>>url===', _url)
    return new Promise((resolve, reject) => {
        fetch(_url, options).then((response) => response.text())
            .then((responseText) => {
                LOG('分销===>>>>' + responseText)
                let rrs = JSON.parse(responseText);
                resolve(rrs);
            })
            .catch((error) => {
                reject(error);
            });
    })

}

const fetchRequest = (url, data, method) => {
    return _fetch(request(url, data, method), 15000)
}

export { fetchRequest, _fetchJava }