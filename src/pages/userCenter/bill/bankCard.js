import React, { Component } from 'react';
import {
    View,
    Image,
    StyleSheet,
    TextInput,
    Text,
    ScrollView,
    TouchableOpacity,
    ImageBackground,
    FlatList
} from 'react-native'
import Header from '../../../component/header'
import utils from '../../../common/utils'
import Api from '../../../api/api'
import Loading from '../../../component/loading'
export default class bankCard extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            bankInfo: null,
            w: 200,
            h: 200,
        }
    }

    async componentDidMount() {
        await this.setState({ isLoading: true })
        Api.getBankCard().then(res => {
            this.setState({ isLoading: false })
            if (res.data.bankInfo) {
                this.setState({
                    bankInfo: res.data.bankInfo
                })
                if (res.data.bankInfo?.psFile) {
                    this.getImageData(res.data.bankInfo.psFile)
                }
            } else {
                utils.onToast('没有绑定银行卡')
                this.props.navigation.pop()
            }
        })
    }

    getImageData(url) {
        Image.getSize(url, (width, height) => {
            let h = this.state.w / width * height
            this.setState({
                h
            })
        })
    }

    onPreview(){
        
    }


    render() {
        let { bankInfo, w, h } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '我的银行卡' }} />
                {
                    bankInfo ?
                        <ScrollView style={{ flex: 1 }}>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>开户银行</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.bank_name}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>开户支行</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.branch_bank_name}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>银行卡号</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.bank_account}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>开户人</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.bank_user}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>手机号码</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.phone}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>开户地</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.province_region_areaname}{bankInfo.city_region_areaname}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>有效期</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.certBeginDate} 至 {bankInfo.certEndDate}</Text>
                            </View>
                            <View style={styles.rows_item}>
                                <Text style={{ fontSize: 14, color: "#333" }}>添加时间</Text>
                                <Text style={{ fontSize: 14, color: "#333" }}>{bankInfo.add_time}</Text>
                            </View>
                            <View style={[styles.rows_item, { backgroundColor: "transparent" }]}>
                                <Text style={{ fontSize: 14, color: "#333" }}>合同快照</Text>
                            </View>
                            <View style={{ paddingHorizontal: 15 }}>
                                <TouchableOpacity onPress={()=>this.onPreview()}>
                                    <Image
                                        source={{ uri: bankInfo.psFile }}
                                        style={{ width: w, height: h }}
                                    />
                                </TouchableOpacity>
                            </View>

                        </ScrollView> : null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}

const styles = StyleSheet.create({
    rows_item: {
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        backgroundColor: "#fff",
        marginBottom: 1
    }
})