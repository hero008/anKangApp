import React, { Component } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput,DeviceEventEmitter } from 'react-native'
import Api from '../../../api/api'
import MyStroage from '../../../common/myStorage'
import Icon from 'react-native-vector-icons/FontAwesome'
import util from '../../../common/utils'
import Loading from '../../../component/loading'
import Header from '../../../component/header'
export default class applyWithdrawal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            bank: null,
            fee: 0,
            resultAmount: 0,
            remark: '',
            isLoading: false,
            bankInfo: null
        };
    }

    componentDidMount() {
        let params = this.props.route.params
        Api.caclCashAmount(params.amount).then(res => {
            this.setState({
                fee: res.data.fee,
                resultAmount: res.data.finalResult
            })
        })

        Api.getBankCard().then(res => {
            this.setState({ isLoading: false })
            if (res.data.bankInfo) {
                this.setState({
                    bankInfo: res.data.bankInfo
                })
            }
        })

    }

    toSelectOrder() {
        this.props.navigation.push('SelectOrder')
    }

    toBank() {
        this.props.navigation.push('BankCardManage', {
            callback: (item) => {
                this.setState({ bank: item })
            }
        })
    }

    async onSubmit() {
        let params = this.props.route.params
        let userData = await MyStroage.getStorageJson('userData')
        let { bankInfo, remark } = this.state

        this.setState({ isLoading: true })
        let obj = {}
        let ids = params.ids
        obj.ids = ids
        obj.uid = userData.motorman_sn
        obj.uname = bankInfo.bank_user
        obj.detail = remark
        obj.bankAccount = bankInfo.branch_bank_name + `(${bankInfo.bank_account})`
        Api.applyCash(obj).then(res => {
            this.setState({ isLoading: false })
            if (res.code == 0) {
                util.onToast('提交成功')
                this.props.navigation.pop(2)
                DeviceEventEmitter.emit('applySuc')
            } else {
                util.onToast('提交失败')
            }


        })
    }

    render() {
        let params = this.props.route.params
        let {fee, resultAmount, isLoading, bankInfo } = this.state
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: '申请提现' }} />
                <View style={[styles.rows_item, styles.border_b]}>
                    <Text style={{ fontSize: 13, color: '#333333' }}>本次提现</Text>
                    <Text style={{ fontSize: 13, color: "#999999" }}>{params.amount}</Text>
                </View>
                <View style={[styles.rows_item, styles.margin_b]}>
                    <Text style={{ fontSize: 13, color: '#333333' }}>预计到账</Text>
                    <Text style={{ fontSize: 13, color: "#999999" }}>{resultAmount}</Text>
                </View>
                <View style={[styles.rows_item, styles.margin_b]}>
                    <Text style={{ fontSize: 13, color: '#333333' }}>手续费</Text>
                    <Text style={{ fontSize: 13, color: "#999999" }}>{params.amount * fee} ({fee * 100}%)</Text>
                </View>
                {
                    bankInfo ?
                        <>
                            <View style={[styles.rows_item, styles.border_b]}>
                                <Text style={{ fontSize: 13, color: '#333333' }}>联系方式</Text>
                                <Text style={{ fontSize: 13, color: "#999999", marginRight: 5 }}>{bankInfo.phone}</Text>
                            </View>
                            <View style={[styles.rows_item, styles.margin_b]}>
                                <Text style={{ fontSize: 13, color: '#333333' }}>提现账户</Text>
                                <Text style={{ fontSize: 13, color: "#999999", marginRight: 5 }}>{bankInfo.branch_bank_name}</Text>
                            </View>
                        </> : null
                }

                <View style={[styles.rows_item, styles.border_b]}>
                    <Text style={{ fontSize: 13, color: '#333333' }}>备注</Text>
                    <View style={{ flex: 1, paddingLeft: 10 }}>
                        <TextInput
                            placeholderTextColor={'#999999'}
                            placeholder={'请输入备注'}
                            underlineColorAndroid={'transparent'}
                            style={{ flex: 1, textAlign: 'right', fontSize: 13, color: "#333333" }}
                            onChangeText={(txt) => this.setState({ remark: txt })}
                        />
                    </View>
                </View>
                <View style={{ paddingTop: 60, paddingHorizontal: 15 }}>
                    <TouchableOpacity onPress={() => this.onSubmit()} style={styles.apply_btn}>
                        <Text style={{ fontSize: 15, color: '#FFFFFF' }}>立即提现</Text>
                    </TouchableOpacity>
                    <View style={{ alignItems: 'center', paddingTop: 15 }}>
                        <Text style={{ fontSize: 12, color: "#999999" }}>提现申请后请耐心等待，一般约48小时到账~</Text>
                    </View>
                </View>
                {isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    rows_item: {
        height: 55,
        backgroundColor: "#fff",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15
    },
    border_b: {
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    },
    margin_b: {
        marginBottom: 10
    },
    apply_btn: {
        height: 44,
        backgroundColor: '#55B4B4',
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: "center",
    }
})