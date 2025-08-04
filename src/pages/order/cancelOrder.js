import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity,DeviceEventEmitter } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import Loading from '../../component/loading'
import Api from '../../api/api'
import util from '../../common/utils'

//取消订单 界面
export default class cancelOrder extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            msgData: {},
            msgActive: null
        }
    }

    componentDidMount() {
        this.getMsg()
    }

    getMsg() {
        Api.getCancelTxt().then(res => {
            this.setState({
                msgData: res.data
            })
        })
    }

    onCancel() {
        let {msgActive} = this.state
        if(!msgActive){
            util.onToast('请选择取消原因')
            return false
        }
        let params = this.props.route.params
        let obj={
            order_sn:params.order_sn,
            cause_id:msgActive.msg_id
        }
        Api.cancelOrder(obj).then(res=>{
            util.onToast(res.msg)
            if(res.status==0){
                params.callback&&params.callback()

                // 订单变化
                DeviceEventEmitter.emit('changeOrder')
                this.props.navigation.pop()
            }
        })
        
    }

    render() {
        let { msgData, msgActive } = this.state
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: '取消订单' }} />
                <ScrollView style={{ flex: 1 }}>
                    <View style={{ paddingHorizontal: 15, paddingTop: 20, paddingBottom: 10 }}>
                        <Text style={{ fontSize: 14, color: "#696969" }}>客户原因:</Text>
                    </View>
                    {
                        (msgData.userNoteList || []).map((item, index) => {
                            return (
                                <TouchableOpacity onPress={() => this.setState({ msgActive: item })} key={index} style={styles.msg_item}>
                                    <Icon name={msgActive && msgActive.msg_id == item.msg_id ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={msgActive && msgActive.msg_id == item.msg_id ? '#FC7E41' : '#999'} />
                                    <View style={{ flex: 1, paddingLeft: 8 }}>
                                        <Text>{item.msg}</Text>
                                    </View>
                                </TouchableOpacity>
                            )
                        })
                    }
                    <View style={{ paddingHorizontal: 15, paddingTop: 20, paddingBottom: 10 }}>
                        <Text style={{ fontSize: 14, color: "#696969" }}>司机原因:</Text>
                    </View>
                    {
                        (msgData.motormanNoteList || []).map((item, index) => {
                            return (
                                <TouchableOpacity onPress={() => this.setState({ msgActive: item })} key={index} style={styles.msg_item}>
                                    <Icon name={msgActive && msgActive.msg_id == item.msg_id ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={msgActive && msgActive.msg_id == item.msg_id ? '#FC7E41' : '#999'} />
                                    <View style={{ flex: 1, paddingLeft: 8 }}>
                                        <Text>{item.msg}</Text>
                                    </View>
                                </TouchableOpacity>
                            )
                        })
                    }
                </ScrollView>
                <View style={{ paddingHorizontal: 15, paddingBottom: 20 }}>
                    <TouchableOpacity onPress={() => this.onCancel()} style={styles.save_btn}>
                        <Text style={{ fontSize: 16, color: "#000", fontWeight: 'bold' }}>取消订单</Text>
                    </TouchableOpacity>
                </View>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    msg_item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: "#fff",
        marginBottom: 1
    },
    save_btn: {
        height: 45,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        borderRadius: 10,
        marginTop: 20
    }
})