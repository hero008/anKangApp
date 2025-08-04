import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import Loading from '../../component/loading'
import Api from '../../api/api'
export default class forgetPassword extends Component {
    constructor(props) {
        super()
        this.state = {
            secure: true,
            isLoading: false,
            isSend: false,
            seconds: 119,
            phone: '',
            code: '',
            password: '',
            userData: null
        }
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    sendCode() {
        let { phone } = this.state
        if (!phone) {
            util.onToast('请输入手机号码')
        }
        let obj = {
            phone,
            type: 'recover'
        }
        this.setLoading(true)
        Api.getCode(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.setState({ isSend: true, seconds: 119 })
                this.sendSuc()
            }
        })
    }

    sendSuc() {
        this.timer && clearInterval(this.timer)
        this.timer = setInterval(() => {
            let { seconds } = this.state
            seconds--
            if (seconds <= 0) {
                this.timer && clearInterval(this.timer)
                this.setState({ isSend: false })
            }
            this.setState({ seconds })
        }, 1000);
    }

    onSubmit() {
        let { phone, code, password } = this.state
        if (!phone) {
            util.onToast('请输入手机号码')
            return false
        }
        if (!code) {
            util.onToast('请输入验证码')
            return false
        }
        if (!password) {
            util.onToast('请输入新的登录密码')
            return false
        }
        this.setLoading(true)
        let obj = {
            phone,
            code,
            password,
            confirm: password
        }
        Api.findPassword(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.props.navigation.pop()
            }
        })
    }

    render() {
        let { secure, isSend, seconds } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false}>
                    <View style={{ paddingTop: 100, alignItems: 'center', paddingBottom: 50 }}>
                        <Image
                            source={require('../../static/logo.png')}
                            style={{ width: 138, height: 151 }}
                        />
                    </View>
                    <View style={{ paddingHorizontal: 35 }}>
                        <View style={[styles.input_view, { marginBottom: 20 }]}>
                            <TextInput
                                placeholder={'请输入手机号码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                keyboardType={'numeric'}
                                onChangeText={(txt) => this.setState({ phone: txt })}
                            />
                        </View>
                        <View style={[styles.input_view, { marginBottom: 20 }]}>
                            <TextInput
                                placeholder={'请输入验证码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                keyboardType={'numeric'}
                                onChangeText={(txt) => this.setState({ code: txt })}
                            />
                            <TouchableOpacity disabled={isSend} onPress={() => this.sendCode()}>
                                <Text style={{ fontSize: 13, color: '#DE401A' }}>{isSend ? `${seconds}s` : '获取验证码'}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.input_view]}>
                            <TextInput
                                placeholder={'请输入账号密码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                secureTextEntry={secure}
                                onChangeText={(txt) => this.setState({ password: txt })}
                            />
                            <TouchableOpacity onPress={() => this.setState({ secure: !secure })}>
                                {
                                    secure ?
                                        <Icon name='eye-off-outline' size={18} color="#999" /> :
                                        <Icon name='eye-outline' size={18} color="#999" />
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={{ paddingTop: 60, paddingHorizontal: 40 }}>
                        <TouchableOpacity onPress={() => this.onSubmit()} style={styles.login_btn}>
                            <Text style={{ fontSize: 15, color: "#111111" }}>确认修改</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    input_view: {
        height: 46,
        borderRadius: 23,
        backgroundColor: "#F2F2F2",
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center'
    },
    input_txt: {
        flex: 1,
        fontSize: 13,
        color: '#333',
    },
    login_btn: {
        backgroundColor: "#F1B603",
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center'
    }
})