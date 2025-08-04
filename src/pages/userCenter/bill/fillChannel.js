import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput
} from 'react-native'
import Header from '../../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../../common/utils'
import Api from '../../../api/api'
import Loading from '../../../component/loading'
export default class fillChannel extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            bank_name: '',
            sub_bank_name: '',
            bank_account: '',
            bank_user: '',
            alipay_account: '',
            alipay_name: ''
        }
    }

    componentDidMount() {
        let params = this.props.route.params
        let bankConfig = params.bankConfig
        let aliConfig = params.aliConfig
        if (bankConfig) {
            this.setState({
                bank_name: bankConfig.bank_name,
                sub_bank_name: bankConfig.sub_bank_name,
                bank_account: bankConfig.bank_account,
                bank_user: bankConfig.bank_user,
            })
        }
        if (aliConfig) {
            this.setState({
                alipay_account: aliConfig.alipay_account,
                alipay_name: aliConfig.alipay_name
            })
        }
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    onSubmit() {
        let params = this.props.route.params
        if (params.type == 1) {
            this.saveBank()
        } else {
            this.saveAli()
        }
    }
    saveBank() {
        let { bank_name, sub_bank_name, bank_account, bank_user } = this.state
        if (!bank_name) {
            util.onToast('请输入银行名称')
            return false
        }
        if (!sub_bank_name) {
            util.onToast('请输入银行支行名称')
            return false
        }
        if (!bank_account) {
            util.onToast('请输入银行卡号')
            return false
        }
        if (!bank_user) {
            util.onToast('请输入银行开户号')
            return false
        }
        this.setLoading(true)
        let obj = {
            bank_name,
            sub_bank_name,
            bank_account,
            bank_user
        }
        Api.saveCashConfig(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                let params = this.props.route.params
                params.callback()
                this.props.navigation.pop()
            }
        })
    }

    render() {
        let params = this.props.route.params
        let { bank_name, sub_bank_name, bank_account, bank_user, alipay_account, alipay_name } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: params.type == 1 ? '绑定银行卡' : '绑定支付宝' }} />
                <View style={{ marginTop: 10 }}>
                    {
                        params.type == 1 ?
                            <>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>银行</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={bank_name}
                                            placeholder={'请填写银行，如：中国银行'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ bank_name: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>银行支行</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={sub_bank_name}
                                            placeholder={'请填写银行支行，如：广州番禺支行'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ sub_bank_name: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>银行卡号</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={bank_account}
                                            placeholder={'请填写银行卡号'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ bank_account: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>银行开户名</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={bank_user}
                                            placeholder={'请填写银行开户人姓名'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ bank_user: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                            </> :
                            <>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>支付宝账号</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={alipay_account}
                                            placeholder={'请填写支付宝账号'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ alipay_account: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                                <View style={styles.input_rows}>
                                    <Text style={{ fontSize: 13, color: "#333333" }}>姓名</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                                        <TextInput
                                            defaultValue={alipay_name}
                                            placeholder={'请填写支付宝实名用户姓名'}
                                            placeholderTextColor={'#99A8B1'}
                                            underlineColorAndroid={'transparent'}
                                            style={styles.input_txt}
                                            onChangeText={(txt) => this.setState({ alipay_name: txt })}
                                        />
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                            </>
                    }
                    <View style={{ paddingHorizontal: 15, paddingTop: 40 }}>
                        <TouchableOpacity onPress={() => this.onSubmit()} style={styles.confirm_btn}>
                            <Text style={{ fontSize: 15, color: "#000000" }}>保存</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ paddingTop: 10, alignItems: 'center' }}>
                        <Text style={{ fontSize: 12, color: '#E92700' }}>请确保信息正确，提现成功后无法退款</Text>
                    </View>
                </View>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    input_rows: {
        height: 55,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 1,
        paddingHorizontal: 15,
        backgroundColor: "#fff"
    },
    input_txt: {
        flex: 1,
        fontSize: 13,
        color: "#333",
        textAlign: 'right'
    },
    confirm_btn: {
        height: 45,
        backgroundColor: "#F1B603",
        borderRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center'
    }
})