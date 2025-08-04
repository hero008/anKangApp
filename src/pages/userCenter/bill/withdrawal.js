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
import utils from '../../../common/utils'
import Api from '../../../api/api'
import Loading from '../../../component/loading'
import myStorage from '../../../common/myStorage'
export default class withdrawal extends Component {
    constructor(props) {
        super(props)
        this.state = {
            myProfit: 0,
            money: 0,
            channel: null,
            config: null,
            isLoading:false
        }
    }

    componentDidMount() {
        let params = this.props.route.params
        this.setState({
            myProfit: params.myProfit
        })
    }

    toChannel() {
        this.props.navigation.push('channel', {
            callback: (obj) => {
                this.setState({
                    config: obj
                })
            }
        })
    }

    async onSubmit() {
        let {money,config} = this.state
        if(!money){
            utils.onToast('请输入提现金额')
            return false
        }
        if(!config){
            utils.onToast('请选择提现渠道')
            return false
        }
        let userData = await myStorage.getStorageJson('userData')
        let obj={
            type:config.type=='bank'?1:2,
            money,
            phone:userData.phone
        }
        this.setState({isLoading:true})
        Api.applyCash(obj).then(res=>{
            this.setState({isLoading:false})
            utils.onToast(res.msg)
            if(res.status==0){
                let params = this.props.route.params
                params.callback()
                this.props.navigation.pop()
            }
        })

    }

    render() {
        let { myProfit, config } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '申请提现' }} />
                <View style={{ marginTop: 10 }}>
                    <View style={styles.input_rows}>
                        <Text style={{ fontSize: 13, color: "#333333" }}>可提金额</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                            <TextInput
                                defaultValue={`¥${myProfit}`}
                                editable={false}
                                underlineColorAndroid={'transparent'}
                                style={[styles.input_txt, { color: "#E92700" }]}
                            />
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </View>
                    </View>
                    <View style={styles.input_rows}>
                        <Text style={{ fontSize: 13, color: "#333333" }}>本次提现</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入提现金额'}
                                placeholderTextColor={'#99A8B1'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ money: txt })}
                            />
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </View>
                    </View>
                    <TouchableOpacity onPress={() => this.toChannel()} style={[styles.input_rows, { marginTop: 10 }]}>
                        <Text style={{ fontSize: 13, color: "#333333" }}>提现渠道</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: 10 }}>
                            <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                {
                                    config ?
                                        <Text style={{ fontSize: 13, color: '#333' }}>{config.type=='bank'?'银行卡':'支付宝'}</Text> :
                                        <Text style={{ fontSize: 13, color: '#99A8B1' }}>请选择提现渠道</Text>
                                }
                            </View>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </View>
                    </TouchableOpacity>
                    <View style={{ paddingHorizontal: 15, paddingVertical: 40 }}>
                        <TouchableOpacity onPress={() => this.onSubmit()} style={styles.confirm_btn}>
                            <Text style={{ fontSize: 15, color: "#000000" }}>申请提现</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {this.state.isLoading&&<Loading/>}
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