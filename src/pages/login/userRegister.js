import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import Api from '../../api/api'
import Loading from '../../component/loading'
import { CommonActions } from '@react-navigation/native';
import myStorage from '../../common/myStorage'
export default class userRegister extends Component {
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
            parent_id: ''
        }
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }
    sendCode() {
        let { phone } = this.state
        const validatePhoneNumber = (phoneNumber) => {
            const regex = /^1[3-9]\d{9}$/;
            return regex.test(phoneNumber);
        }
        if (!validatePhoneNumber(phone)) {
            util.onToast('请输入正确手机号码')
            return false
        }
        this.setLoading(true)
        let obj = {
            phone
        }
        Api.getCode(obj).then(res => {
            LOG('====>>>getCode===>>', JSON.stringify(res))
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.sendCodeSuc()
            }
        })
    }

    sendCodeSuc() {
        this.setState({ isSend: true })
        this.timer && clearInterval(this.timer)
        this.timer = setInterval(() => {
            let seconds = this.state.seconds
            seconds--
            if (seconds <= 0) {
                this.setState({
                    isSend:false
                })
                clearInterval(this.timer)
            }
            this.setState({
                seconds
            })
        }, 1000);
    }

    onRegister() {
        let { phone, code, password, parent_id } = this.state
        if (!code) {
            util.onToast('请输入验证码')
            return false
        }
        if (!password) {
            util.onToast('请输入登录密码')
            return false
        }
        this.setLoading(true)
        let obj = {
            phone,
            pwd: password,
            verifyCode: code,
            parent_id
        }
        Api.registerUser(obj).then(res => {
            util.onToast(res.msg)
            this.setLoading(false)
            if (res.status == 0) {
                let data = res.data
                myStorage.saveStorage('userData', JSON.stringify(data))
                this.registerSuc()
            }
        })
    }

    registerSuc() {
        this.props.navigation.dispatch(
            CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'recruit' },
                ],
            })
        );
    }

    render() {
        let { secure, isSend, seconds } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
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
                            {
                                isSend ?
                                    <Text style={{ fontSize: 13, color: '#DE401A' }}>{seconds}s</Text> :
                                    <Text onPress={() => this.sendCode()} style={{ fontSize: 13, color: '#DE401A' }}>获取验证码</Text>
                            }

                        </View>
                        <View style={[styles.input_view, { marginBottom: 20 }]}>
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
                        <View style={styles.input_view}>
                            <TextInput
                                placeholder={'请输入邀请码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                keyboardType={'numeric'}
                                onChangeText={(txt) => this.setState({ parent_id: txt })}
                            />
                        </View>
                    </View>
                    <View style={{ paddingTop: 40, paddingHorizontal: 40 }}>
                        <TouchableOpacity onPress={() => this.onRegister()} style={styles.login_btn}>
                            <Text style={{ fontSize: 15, color: "#111111" }}>注册</Text>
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