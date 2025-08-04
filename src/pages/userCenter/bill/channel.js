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
import Api from '../../../api/api'
import util from '../../../common/utils'
import Loading from '../../../component/loading'
export default class channel extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            bankConfig: null,
            aliConfig: null,
            type: ''
        }
    }


    componentDidMount() {
        this.getConfig()
    }

    getConfig() {
        this.setState({ isLoading: true })
        Api.getCashConfig().then(res => {
            this.setState({ isLoading: false })
            if (res.status == 0) {
                if (res.data.bank_account) {
                    let obj = {
                        bank_name: res.data.bank_name,
                        sub_bank_name: res.data.sub_bank_name,
                        bank_account: res.data.bank_account,
                        bank_user: res.data.bank_user
                    }
                    this.setState({ bankConfig: obj })
                }
                if (res.data.alipay_account) {
                    let obj = {
                        alipay_account: res.data.alipay_account,
                        alipay_name: res.data.alipay_name
                    }
                    this.setState({ aliConfig: obj })
                }
            }
        })
    }

    toFill(type) {
        let {bankConfig,aliConfig} = this.state
        this.props.navigation.push('fillChannel', {
            type,
            bankConfig,
            aliConfig,
            callback: () => {
                this.getConfig()
            }
        })
    }

    setConfig(type) {
        let { bankConfig, aliConfig } = this.state
        if (type == 'bank') {
            if (!bankConfig) {
                util.onToast('您还设置银行卡渠道')
                return false
            }
        }
        if (type == 'ali') {
            if (!aliConfig) {
                util.onToast('您还设置支付宝渠道')
                return false
            }
        }
        this.setState({ type })
    }

    onSubmit(){
        let { type, bankConfig, aliConfig } = this.state
        if(!type){
            util.onToast('请选择提现渠道')
            return false
        }
        let obj={
            type,
            data:type=='bank'?bankConfig:aliConfig
        }
        let params = this.props.route.params
        params.callback(obj)
        this.props.navigation.pop()
    }

    render() {
        let { type, bankConfig, aliConfig } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '提现渠道' }} />
                <View style={{ marginTop: 10 }}>
                    <View onPress={() => this.toFill(1)} style={styles.rows_item}>
                        <TouchableOpacity onPress={() => this.setConfig('bank')} style={{ flexDirection: 'row', alignContent: 'center' }}>
                            <Icon name={type == 'bank' ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={type == 'bank' ? '#F1B603' : '#C8C8C8'} />
                            <Text style={{ fontSize: 13, color: "#333333", marginTop: 1, marginLeft: 5 }}>银行卡</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.toFill(1)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, color: bankConfig ? '#333' : "#9a9a9a" }}>{bankConfig ? '已' : '未'}设置</Text>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.rows_item}>
                        <TouchableOpacity onPress={() => this.setConfig('ali')} style={{ flexDirection: 'row', alignContent: 'center' }}>
                            <Icon name={type == 'ali' ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={type == 'ali' ? '#F1B603' : '#C8C8C8'} />
                            <Text style={{ fontSize: 13, color: "#333333", marginTop: 1, marginLeft: 5 }}>银行卡</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.toFill(2)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, color: aliConfig ? '#333' : "#9a9a9a" }}>{aliConfig ? '已' : '未'}设置</Text>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{ paddingHorizontal: 15, paddingVertical: 40 }}>
                    <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.confirm_btn}>
                        <Text style={{ fontSize: 15, color: "#000000" }}>确认</Text>
                    </TouchableOpacity>
                </View>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    rows_item: {
        height: 55,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: "#fff",
        marginBottom: 1
    },
    confirm_btn: {
        height: 45,
        backgroundColor: "#F1B603",
        borderRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center'
    }
})