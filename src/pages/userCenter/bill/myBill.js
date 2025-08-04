import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    ImageBackground,
    DeviceEventEmitter
} from 'react-native'
import Header from '../../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../../common/utils'
import Loading from '../../../component/loading'
import Api from '../../../api/api'
export default class myBill extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            billData: null
        }
    }

    componentDidMount() {
        this.getBill()
        DeviceEventEmitter.addListener('applySuc',()=>{
            this.getBill()
        })
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    getBill() {
        this.setLoading(true)
        Api.getRewardInfo().then(res=>{
            this.setLoading(false)
            this.setState({
                billData:res.data
            })
        })
        // Api.getPrize().then(res => {
        //     this.setLoading(false)
        //     this.setState({
        //         billData: res.data
        //     })
        // })
    }

    toInfo(type) {
        this.props.navigation.push('billInfo',{
            type
        })
    }



    onWithdraw() {
        this.props.navigation.push('selectOrder')
    }

    toBank(){
        this.props.navigation.push('bankCard')
    }

    render() {
        let { billData } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '账单' }} />
                {
                    billData ?
                        <View style={{ flex: 1 }}>
                            <View style={{ flex: 1 }}>
                                <View style={{ backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 15 }}>
                                    <ImageBackground
                                        source={require('../../../static/score_bg.png')}
                                        style={styles.score_bg}
                                    >
                                        <TouchableOpacity onPress={() => this.toInfo(1)} style={styles.bill_list_bg}>
                                            <Text style={{ fontSize: 13, color: "#111111", marginBottom: 10 }}>可提现总收益</Text>
                                            <Text style={{ fontSize: 31, color: "#111111" }}>{billData.withdrawable}<Text style={{ fontSize: 14 }}>收益</Text></Text>
                                        </TouchableOpacity>
                                    </ImageBackground>
                                </View>

                                <TouchableOpacity onPress={() => this.toInfo(0)} style={[styles.rows_item, { marginBottom: 10 }]}>
                                    <Text style={{ fontSize: 14, color: "#333" }}>待完成收益</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 16, color: "#000" }}>{billData.completable}</Text>
                                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                                    </View>
                                </TouchableOpacity>
                                <View style={[styles.rows_item, { marginBottom: 1 }]}>
                                    <Text style={{ fontSize: 14, color: "#333" }}>已提现收益</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 16, color: "#000" }}>{billData.withdrawed}</Text>
                                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                                    </View>
                                </View>
                                <TouchableOpacity onPress={() => this.toInfo(-1)} style={[styles.rows_item, { marginBottom: 1 }]}>
                                    <Text style={{ fontSize: 14, color: "#333" }}>历史总收益</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 16, color: "#000" }}>{billData.total}</Text>
                                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={()=>this.toBank()} style={[styles.rows_item]}>
                                    <Text style={{ fontSize: 14, color: "#333" }}>我的银行卡</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={{ paddingVertical: 12, paddingHorizontal: 15, backgroundColor: "#fff" }}>
                                <TouchableOpacity onPress={() => this.onWithdraw()} style={styles.confirm_btn}>
                                    <Text style={{ fontSize: 15, color: "#000000" }}>申请提现</Text>
                                </TouchableOpacity>
                            </View>
                        </View> :
                        null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}

const styles = StyleSheet.create({
    bill_list_bg: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        paddingLeft: 20,
        justifyContent: 'center'
    },
    rows_item: {
        height: 55,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: "#fff"
    },
    confirm_btn: {
        height: 45,
        backgroundColor: "#F1B603",
        borderRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    score_bg: {
        width: util.size.width - 20,
        height: (util.size.width - 20) / 71 * 24,
    }
})