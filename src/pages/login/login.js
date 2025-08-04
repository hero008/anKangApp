import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import Loading from '../../component/loading'
import Api from '../../api/api'
import MyStorage from '../../common/myStorage'
import { CommonActions } from '@react-navigation/native';
import AudioRecord from '../../common/audioRecord';
const audioRecord = new AudioRecord()

export default class login extends Component {
    constructor(props) {
        super()
        this.state = {
            secure: true,
            phone: '',
            password: '',
            isLoading: false,
            type: 1,
            code: '',
            seconds: 119,
            isSend: false,
            isAgree: false,
            isMust: 0
        }
    }

    async componentDidMount() {
        Api.isMustBindCard().then(res => {
            console.log('====', res)
            this.setState({
                isMust: res.data.must
            })
        })

        let account = await MyStorage.getStorageJson('account')
        console.log('==', account)
        if (account) {
            console.log('==', account)

            this.setState({
                phone: account.phone,
                password: account.password || ""
            })
        }

    }

    toRegister() {
        this.props.navigation.push('userRegister')
    }

    toForget() {
        this.props.navigation.push('forgetPassword')
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    async onLogin() {
        let { type } = this.state
        if (type == 1) {
            this.loginPassword()
        } else {
            this.loginPhone()
        }
    }

    loginPassword() {
        let { phone, password, isAgree } = this.state
        if (!phone) {
            util.onToast('请输入手机号码')
            return false
        }
        if (!password) {
            util.onToast('请输入登录密码')
            return false
        }
        if (!isAgree) {
            util.onToast('请先阅读并同意《用户协议》和《个人信息处理规则》')
            return false
        }
        this.setLoading(true)
        let obj = {
            phone,
            password
        }
        Api.login(obj).then(res => {
            MyStorage.saveStorage('account', JSON.stringify(obj))
            this.setLoading(false)
            this.loginSuc(res)
        })
    }

    async loginSuc(res) {

        if (res.status == 0) {
            let data = res.data
            await MyStorage.saveStorage('userData', JSON.stringify(data))
            let component = ''
            if (data.resource_status == -1 || data.resource_status == -2) {
                component = 'recruit'
            } else if (data.resource_status == 1) {
                component = 'registerSuc'
            } else if (data.resource_status == 2) {
                if (this.state.isMust) {
                    if (data.is_bank_real == 0) {
                        let cardState = await this.getIdCardState()
                        if (cardState.status == 0) {
                            component = 'bindBank'
                        } else {
                            component = 'bindIDCard'
                        }
                    } else if (data.is_bank_real == 1) {
                        if (data.bank_phone_status == 0) {
                            component = 'getBankCode'
                        } else {
                            component = 'bindBankState'
                        }
                    } else {
                        component = 'orderHall'
                    }
                } else {
                    component = 'orderHall'
                }
            }
            if (component == 'bindIDCard') {
                util.onToast('请先完善身份证信息')
            } else {
                util.onToast(res.msg)
            }
            this.props.navigation.dispatch(
                CommonActions.reset({
                    index: 1,
                    routes: [
                        { name: component },
                    ],
                })
            );
        } else {
            util.onToast(res.msg)
        }

    }

    async getIdCardState() {
        return new Promise((reslove) => {
            Api.checkIdCard().then(res => {
                reslove(res)
            })
        })
    }


    loginPhone() {
        let { phone, code, isAgree } = this.state
        if (!phone) {
            util.onToast('请输入手机号码')
            return false
        }
        if (!code) {
            util.onToast('请输入验证码')
            return false
        }
        if (!isAgree) {
            util.onToast('请先阅读并同意《用户协议》和《个人信息处理规则》')
            return false
        }
        let obj = {
            phone,
            code
        }
        this.setLoading(true)
        Api.loginPhone(obj).then(res => {
            LOG('====>>>', res)
            MyStorage.saveStorage('account', JSON.stringify(obj))
            this.setLoading(false)
            this.loginSuc(res)
        })
    }


    getCode() {

        const validatePhoneNumber = (phoneNumber) => {
            const regex = /^1[3-9]\d{9}$/;
            return regex.test(phoneNumber);
        }

        let { phone } = this.state
        if (!validatePhoneNumber(phone)) {
            util.onToast('请输入正确手机号码')
            return false
        }
        let obj = {
            phone,
            type: 'login'
        }
        Api.getCode(obj).then(res => {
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
            this.setState({
                seconds
            })
            if (seconds <= 0) {
                this.timer && clearInterval(this.timer)
                this.setState({
                    isSend: false,
                    seconds: 119
                })
            }
        }, 1000);
    }

    toArticle(title, id) {
        this.props.navigation.push('articleDetail', {
            title,
            article_id: id
        })
    }
 // 登录界面
    render() {
        let { secure, type, seconds, isSend, isAgree } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false}>
                    <View style={{ paddingTop: 100, alignItems: 'center', paddingBottom: 50 }}>
                        <Image
                            source={require('../../static/logo.png')}
                            style={{ width: 138, height: 138 }}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: 20 }}>
                        <Text onPress={() => this.setState({ type: 1 })} style={{ fontSize: 14, color: "#333", fontWeight: type == 1 ? 'bold' : 'normal' }}>密码登录</Text>
                        <Text onPress={() => this.setState({ type: 2 })} style={{ fontSize: 14, color: "#333", fontWeight: type == 2 ? 'bold' : 'normal', marginLeft: 20 }}>验证码登录</Text>
                    </View>
                    <View style={{ paddingHorizontal: 35 }}>
                        <View style={[styles.input_view, { marginBottom: 20 }]}>
                            <TextInput
                                placeholder={'请输入手机号码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                defaultValue={this.state.phone}
                                style={styles.input_txt}
                                keyboardType={'numeric'}
                                onChangeText={(txt) => this.setState({ phone: txt })}
                            />
                        </View>
                        {
                            type == 1 ?
                                <View style={styles.input_view}>
                                    <TextInput
                                        placeholder={'请输入账号密码'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={this.state.password}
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
                                </View> :
                                <View style={styles.input_view}>
                                    <TextInput
                                        placeholder={'请输入验证码'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        onChangeText={(txt) => this.setState({ code: txt })}
                                    />
                                    <TouchableOpacity onPress={() => this.getCode()}>
                                        <Text style={{ fontSize: 12, color: isSend ? '#F1B603' : '#696969' }}>{isSend ? `${seconds}s` : '获取验证码'}</Text>
                                    </TouchableOpacity>
                                </View>
                        }
                        <View style={{ paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' }}>
                            <TouchableOpacity onPress={() => this.toRegister()}>
                                <Text style={{ fontSize: 12, color: "#666666" }}>注册</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.toForget()}>
                                <Text style={{ fontSize: 12, color: "#666666" }}>忘记密码</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={{ paddingTop: 80, paddingHorizontal: 40,paddingBottom:40 }}>
                        <TouchableOpacity onPress={() => this.onLogin()} style={styles.login_btn}>
                            <Text style={{ fontSize: 15, color: "#111111" }}>登录</Text>
                        </TouchableOpacity>
                        <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 20, }}>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
                                <TouchableOpacity onPress={() => this.setState({ isAgree: !isAgree })}>
                                    <Icon name={isAgree ? 'checkmark-circle' : 'ellipse-outline'} size={25} color={isAgree ? '#F1B603' : '#9a9a9a'} />
                                </TouchableOpacity>
                                <Text style={{ fontSize: 14, color: "#333" }}>请先阅读并同意</Text>
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
                                <Text onPress={() => this.toArticle('用户协议', 16)} style={{ fontSize: 14, color: "#F1B603" }}>《用户协议》</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{'&'}</Text>
                                <Text onPress={() => this.toArticle('个人信息处理规则', 23)} style={{ fontSize: 14, color: "#F1B603" }}>《个人信息处理规则》</Text>
                            </View>
                        </View>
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