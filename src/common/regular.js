import React from 'react'
const regulat={
    isPhoneNumber(phone){
        var myreg = /^(((13[0-9]{1})|(14[0-9]{1})|(15[0-9]{1})|(16[0-9]{1})|17[0-9]{1}|(18[0-9]{1}|19[0-9]{1}))+\d{8})$/;//验证手机号
        if (myreg.test(phone)) {
            return true;
        } else {
            return false;
        }
    }
}
export default regulat